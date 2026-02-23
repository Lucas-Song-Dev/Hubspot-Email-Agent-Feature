import json
import os
import sys
import traceback
from http.server import BaseHTTPRequestHandler


def _log(msg):
    """Log to stderr so it appears immediately and isn't buffered."""
    print(f"[chat] {msg}", file=sys.stderr, flush=True)

# Will be populated when handler runs in Vercel (deps installed)
def get_anthropic():
    try:
        import anthropic
        return anthropic
    except ImportError:
        return None


def handle_chat(body_str, get_env=None):
    """
    Core chat logic: parse body, call Anthropic, return (status_code, response_dict).
    get_env defaults to os.environ.get for use in tests.
    """
    _log("handle_chat: parsing body")
    env_get = get_env or os.environ.get
    try:
        data = json.loads(body_str)
    except (ValueError, json.JSONDecodeError) as e:
        _log(f"handle_chat: Invalid JSON - {e}")
        return 400, {"error": "Invalid JSON"}
    messages = data.get("messages", [])
    email_state = data.get("emailState", {})
    _log(f"handle_chat: messages={len(messages)}, blocks={len(email_state.get('blocks', []))}")
    api_key = env_get("ANTHROPIC_API_KEY")
    if not api_key:
        _log("handle_chat: ANTHROPIC_API_KEY missing")
        return 500, {"error": "ANTHROPIC_API_KEY not configured"}
    anthropic_mod = get_anthropic()
    if not anthropic_mod:
        _log("handle_chat: anthropic package not available")
        return 500, {"error": "anthropic package not available"}
    tools = [
        {
            "name": "replace_block_content",
            "description": "Replace the content of an existing block. Use when editing a specific block. Keeps block id and type; only content is updated.",
            "input_schema": {
                "type": "object",
                "properties": {
                    "block_id": {"type": "string", "description": "Id of the block to update"},
                    "content": {"type": "object", "description": "New content object for the block (shape depends on block type)"},
                },
                "required": ["block_id", "content"],
            },
        },
        {
            "name": "add_block",
            "description": "Add a new block at a given position. Use when the user wants to add a Text, Button, Image, etc.",
            "input_schema": {
                "type": "object",
                "properties": {
                    "block_type": {"type": "string", "enum": ["text", "button", "image", "video", "divider", "footer", "html", "social", "products", "cart", "payments"], "description": "Type of block to add"},
                    "position": {"type": "integer", "description": "Index in the blocks array (0 = first)"},
                    "content": {"type": "object", "description": "Content for the new block"},
                },
                "required": ["block_type", "position", "content"],
            },
        },
        {
            "name": "remove_block",
            "description": "Remove a block from the email.",
            "input_schema": {
                "type": "object",
                "properties": {"block_id": {"type": "string", "description": "Id of the block to remove"}},
                "required": ["block_id"],
            },
        },
        {
            "name": "set_full_email",
            "description": "Replace the entire email: subject, preview text, and all blocks. Use when the user wants a full rewrite or to fill out the whole email from scratch.",
            "input_schema": {
                "type": "object",
                "properties": {
                    "subject": {"type": "string"},
                    "preview_text": {"type": "string"},
                    "blocks": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "properties": {"id": {"type": "string"}, "type": {"type": "string"}, "content": {"type": "object"}},
                            "required": ["id", "type", "content"],
                        },
                    },
                },
                "required": ["subject", "preview_text", "blocks"],
            },
        },
    ]
    system_prompt = """You are an AI assistant that edits emails inside a HubSpot-style email editor. You can directly modify the email using tool calls—do not ask the user to paste content. Always use the provided tools to make changes.

Current email state (JSON):
""" + json.dumps(email_state, indent=2) + """

When the user asks to edit, add, remove, or rewrite content:
- For targeted edits: use replace_block_content(block_id, content).
- To add a block: use add_block(block_type, position, content).
- To remove a block: use remove_block(block_id).
- For a full rewrite or "fill out the whole email": use set_full_email(subject, preview_text, blocks).

Output exactly what should be placed where via these tools. You may call multiple tools in one response if needed. After calling tools, you can add a short message to the user confirming what you changed."""
    anthropic_messages = []
    for m in messages:
        role = m.get("role")
        content = m.get("content", "")
        if role == "user":
            anthropic_messages.append({"role": "user", "content": content})
        elif role == "assistant":
            anthropic_messages.append({"role": "assistant", "content": content})
    try:
        _log("handle_chat: calling Anthropic API (model=claude-haiku-4-5-20251001)...")
        client = anthropic_mod.Anthropic(api_key=api_key)
        resp = client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=4096,
            system=system_prompt,
            tools=tools,
            messages=anthropic_messages,
        )
        _log("handle_chat: Anthropic API responded OK")
    except Exception as e:
        _log(f"handle_chat: Anthropic API error: {e}")
        traceback.print_exc(file=sys.stderr)
        return 500, {"error": str(e)}
    assistant_text = ""
    tool_calls = []
    for block in resp.content:
        block_type = getattr(block, "type", None) or (block.get("type") if isinstance(block, dict) else None)
        if block_type == "text":
            assistant_text += (getattr(block, "text", None) or (block.get("text") if isinstance(block, dict) else "") or "")
        elif block_type == "tool_use":
            tool_calls.append({
                "id": getattr(block, "id", None) or (block.get("id") if isinstance(block, dict) else ""),
                "name": getattr(block, "name", None) or (block.get("name") if isinstance(block, dict) else ""),
                "input": getattr(block, "input", None) or (block.get("input") if isinstance(block, dict) else {}),
            })
    _log(f"handle_chat: success, tool_calls={len(tool_calls)}")
    return 200, {"message": assistant_text, "toolCalls": tool_calls}


class handler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_POST(self):
        _log(f"do_POST: received request path={self.path!r}")
        if self.path != "/api/chat" and not self.path.rstrip("/").endswith("chat"):
            _log(f"do_POST: 404 path not chat")
            self.send_error(404)
            return
        content_length = int(self.headers.get("Content-Length", 0))
        _log(f"do_POST: reading body length={content_length}")
        body = self.rfile.read(content_length).decode("utf-8") if content_length else "{}"
        status, data = handle_chat(body)
        _log(f"do_POST: responding status={status}")
        self._send_json(status, data)

    def _send_json(self, status, data):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode("utf-8"))
