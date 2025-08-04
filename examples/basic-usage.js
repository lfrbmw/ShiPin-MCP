/**
 * ShiPin MCP 基本使用示例
 */
const axios = require('axios');

// MCP服务器地址
const MCP_SERVER_URL = 'http://localhost:3000';

/**
 * 调用MCP工具
 * @param {string} toolName - 工具名称
 * @param {Object} args - 工具参数
 * @returns {Promise<Object>} - 工具执行结果
 */
async function callMCPTool(toolName, args) {
  try {
    const response = await axios.post(`${MCP_SERVER_URL}/mcp/v1/tools`, {
      tool: toolName,
      arguments: args
    });
    return response.data;
  } catch (error) {
    console.error('调用MCP工具失败:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * 示例1：文本生成图片
 */
async function textToImageExample() {
  console.log('示例1：文本生成图片');
  try {
    const result = await callMCPTool('text_to_image', {
      prompt: '一只可爱的小猫在草地上玩耍',
      negative_prompt: '模糊，低质量',
      width: 512,
      height: 512
    });
    console.log('生成的图片URL:', result.result.image_url);
    return result;
  } catch (error) {
    console.error('文本生成图片示例失败:', error);
  }
}

/**
 * 示例2：文本生成语音
 */
async function textToSpeechExample() {
  console.log('示例2：文本生成语音');
  try {
    const result = await callMCPTool('text_to_speech', {
      text: '欢迎使用视频制作工具，这是一段示例语音。',
      speed: 1.0
    });
    console.log('生成的语音URL:', result.result.audio_url);
    return result;
  } catch (error) {
    console.error('文本生成语音示例失败:', error);
  }
}

/**
 * 示例3：生成完整视频内容
 */
async function generateVideoContentExample() {
  console.log('示例3：生成完整视频内容');
  try {
    const result = await callMCPTool('generate_video_content', {
      topic: '人工智能的未来发展',
      style: '教育',
      duration: 30
    });
    console.log('生成的视频内容:', result.result);
    return result;
  } catch (error) {
    console.error('生成视频内容示例失败:', error);
  }
}

/**
 * 运行所有示例
 */
async function runAllExamples() {
  await textToImageExample();
  console.log('-------------------');
  
  await textToSpeechExample();
  console.log('-------------------');
  
  await generateVideoContentExample();
  console.log('-------------------');
  
  console.log('所有示例执行完毕');
}

// 运行示例
runAllExamples();