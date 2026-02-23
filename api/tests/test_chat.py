"""Tests for the /api/chat handler. Mocks Anthropic to avoid real API calls."""
import json
import os
import sys
from unittest.mock import MagicMock, patch

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from chat import handle_chat


def test_chat_invalid_json_returns_400():
    status, data = handle_chat("not json")
    assert status == 400
    assert "error" in data and "JSON" in data["error"]


def test_chat_missing_api_key_returns_500():
    def no_key(k):
        return None
    status, data = handle_chat('{"messages":[],"emailState":{}}', get_env=no_key)
    assert status == 500
    assert "error" in data and "ANTHROPIC" in data["error"]


def test_chat_empty_api_key_returns_500():
    def empty_key(k):
        return "" if k == "ANTHROPIC_API_KEY" else os.environ.get(k)
    status, data = handle_chat('{"messages":[],"emailState":{}}', get_env=empty_key)
    assert status == 500
    assert "error" in data


def test_chat_success_returns_200_and_message():
    mock_content = [
        MagicMock(type="text", text="I added a greeting."),
    ]
    get_env = lambda k: "test-key" if k == "ANTHROPIC_API_KEY" else os.environ.get(k)
    with patch("chat.get_anthropic") as get_anthropic:
        get_anthropic.return_value = MagicMock()
        client = MagicMock()
        client.messages.create.return_value = MagicMock(content=mock_content)
        get_anthropic.return_value.Anthropic.return_value = client
        status, data = handle_chat(
            json.dumps({
                "messages": [{"role": "user", "content": "Add a hello"}],
                "emailState": {"blocks": []},
            }),
            get_env=get_env,
        )
    assert status == 200
    assert "message" in data
    assert "I added a greeting." in data["message"]
    assert "toolCalls" in data
    assert isinstance(data["toolCalls"], list)


def test_chat_returns_tool_calls_when_present():
    mock_tool = MagicMock()
    mock_tool.type = "tool_use"
    mock_tool.id = "tc_1"
    mock_tool.name = "add_block"
    mock_tool.input = {"block_type": "text", "position": 0, "content": {"html": "<p>Hi</p>"}}
    mock_content = [
        MagicMock(type="text", text="Done. "),
        mock_tool,
    ]
    get_env = lambda k: "test-key" if k == "ANTHROPIC_API_KEY" else os.environ.get(k)
    with patch("chat.get_anthropic") as get_anthropic:
        get_anthropic.return_value = MagicMock()
        client = MagicMock()
        client.messages.create.return_value = MagicMock(content=mock_content)
        get_anthropic.return_value.Anthropic.return_value = client
        status, data = handle_chat(
            json.dumps({
                "messages": [{"role": "user", "content": "Add a text block"}],
                "emailState": {"blocks": []},
            }),
            get_env=get_env,
        )
    assert status == 200
    assert len(data["toolCalls"]) == 1
    assert data["toolCalls"][0]["name"] == "add_block"
    assert data["toolCalls"][0]["input"]["block_type"] == "text"
