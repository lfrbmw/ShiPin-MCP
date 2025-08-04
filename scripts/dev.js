/**
 * 开发环境启动脚本
 */
const MCPServer = require('../src/mcpServer');
const path = require('path');
const fs = require('fs');

// 检查环境变量文件是否存在
const envPath = path.join(__dirname, '../.env');
if (!fs.existsSync(envPath)) {
  console.error('错误: .env 文件不存在，请从 .env.example 复制一份并配置您的API密钥');
  process.exit(1);
}

// 创建并启动MCP服务器
console.log('正在启动开发环境的MCP服务器...');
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