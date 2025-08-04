/**
 * 配置文件
 * 管理应用程序的各种配置参数
 */
require('dotenv').config();

module.exports = {
  // 火山引擎方舟API配置
  volcAPI: {
    apiKey: process.env.VOLC_API_KEY || 'YOUR_API_KEY_HERE',
  },
  
  // 服务器配置
  server: {
    port: process.env.PORT || 3000,
  },
  
  // 模型配置
  models: {
    llm: 'Kimi-K2',                      // 大语言模型
    tts: 'Doubao-语音合成',               // 语音合成模型
    image: 'Doubao-SeedEdit-3.0-i2i',    // 图像生成模型
    embedding: 'Doubao-embedding-vision', // 向量嵌入模型
  }
};