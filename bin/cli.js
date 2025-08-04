#!/usr/bin/env node

/**
 * ShiPin MCP 命令行工具
 */
const MCPServer = require('../src/mcpServer');
const path = require('path');
const fs = require('fs');

// 解析命令行参数
const args = process.argv.slice(2);
const helpFlag = args.includes('--help') || args.includes('-h');
const versionFlag = args.includes('--version') || args.includes('-v');

// 显示帮助信息
if (helpFlag) {
  console.log(`
ShiPin MCP - 视频制作工具命令行界面

用法:
  shipin-mcp [选项]

选项:
  --help, -h     显示帮助信息
  --version, -v  显示版本信息

示例:
  shipin-mcp     启动MCP服务器
  `);
  process.exit(0);
}

// 显示版本信息
if (versionFlag) {
  const packageJson = require('../package.json');
  console.log(`ShiPin MCP v${packageJson.version}`);
  process.exit(0);
}

// 检查环境变量文件是否存在
const envPath = path.join(process.cwd(), '.env');
if (!fs.existsSync(envPath)) {
  console.warn('警告: .env 文件不存在，将使用默认配置');
}

// 创建并启动MCP服务器
console.log('正在启动 ShiPin MCP 服务器...');
const server = new MCPServer();
server.start();

console.log('提示: 按 Ctrl+C 停止服务器');

// 处理进程退出
process.on('SIGINT', () => {
  console.log('接收到中断信号，正在关闭服务器...');
  server.stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('接收到终止信号，正在关闭服务器...');
  server.stop();
  process.exit(0);
});