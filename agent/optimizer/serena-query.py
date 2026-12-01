"""Run a bounded, read-only Serena query on this repository through MCP."""

import argparse
import asyncio
import os
from pathlib import Path
import sys

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


async def query(root: Path, tool: str, arguments: dict) -> None:
    server = StdioServerParameters(
        command=str(Path(sys.executable).with_name('serena')),
        args=['start-mcp-server', '--context', 'codex', '--project', str(root),
              '--mode', 'no-onboarding', '--add-mode', 'no-memories',
              '--agent-interface', 'tools', '--enable-web-dashboard', 'false'],
        env=dict(os.environ),
    )
    with (Path(os.environ['SERENA_HOME']) / 'query.log').open('a') as log:
        async with stdio_client(server, errlog=log) as (reader, writer):
            async with ClientSession(reader, writer) as session:
                await session.initialize()
                result = await session.call_tool(tool, arguments)
                output = '\n'.join(content.text for content in result.content if content.type == 'text')
    if result.is_error:
        raise RuntimeError(output[:1600])
    print(output[:3600])


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['symbol', 'references'])
    parser.add_argument('path', help='Repository-relative source file')
    parser.add_argument('name', help='Serena symbol path')
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[2]
    path = (root / args.path).resolve()
    if not path.is_relative_to(root) or not path.is_file():
        parser.error('Chọn một tệp nguồn trong repository.')
    symbol = args.command == 'symbol'
    tool = 'find_symbol' if symbol else 'find_referencing_symbols'
    name_key = 'name_path_pattern' if symbol else 'name_path'
    params = {name_key: args.name, 'relative_path': str(path.relative_to(root)), 'max_answer_chars': 3100}
    if symbol:
        params['max_matches'] = 5
    try:
        asyncio.run(asyncio.wait_for(query(root, tool, params), timeout=90))
    except Exception as error:
        parser.exit(1, f"Serena: {error or type(error).__name__}. Log: {os.environ['SERENA_HOME']}/query.log\n")


if __name__ == '__main__':
    main()
