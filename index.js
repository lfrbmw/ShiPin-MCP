/**
 * 视频制作MCP服务器入口文件
 * @author lucianaib
 */
const MCPServer = require('./src/mcpServer');

// 创建并启动MCP服务器
const server = new MCPServer();
server.start();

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