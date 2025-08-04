/**
 * 火山引擎方舟API服务
 * 封装了与火山引擎方舟API的交互
 */
const axios = require('axios');
const config = require('../config/config');

class VolcengineService {
  constructor() {
    this.apiKey = config.volcAPI.apiKey;
    this.baseURL = 'https://open.volcengineapi.com';
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      }
    });
  }

  /**
   * 文本生成图片
   * @param {string} prompt - 图片描述文本
   * @param {Object} options - 其他选项
   * @returns {Promise<Object>} - 生成的图片信息
   */
  async textToImage(prompt, options = {}) {
    try {
      const response = await this.client.post('/api/v1/text_to_image', {
        model: config.models.image,
        prompt,
        ...options
      });
      return response.data;
    } catch (error) {
      console.error('文本生成图片失败:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * 文本生成语音
   * @param {string} text - 需要转换为语音的文本
   * @param {Object} options - 语音选项（如语速、音色等）
   * @returns {Promise<Object>} - 生成的语音信息
   */
  async textToSpeech(text, options = {}) {
    try {
      const response = await this.client.post('/api/v1/text_to_speech', {
        model: config.models.tts,
        text,
        ...options
      });
      return response.data;
    } catch (error) {
      console.error('文本生成语音失败:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * 文本生成视频
   * @param {string} prompt - 视频描述文本
   * @param {Object} options - 其他选项
   * @returns {Promise<Object>} - 生成的视频信息
   */
  async textToVideo(prompt, options = {}) {
    try {
      const response = await this.client.post('/api/v1/text_to_video', {
        prompt,
        ...options
      });
      return response.data;
    } catch (error) {
      console.error('文本生成视频失败:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * 图片生成视频
   * @param {string} imageUrl - 图片URL
   * @param {string} prompt - 视频描述文本
   * @param {Object} options - 其他选项
   * @returns {Promise<Object>} - 生成的视频信息
   */
  async imageToVideo(imageUrl, prompt, options = {}) {
    try {
      const response = await this.client.post('/api/v1/image_to_video', {
        image_url: imageUrl,
        prompt,
        ...options
      });
      return response.data;
    } catch (error) {
      console.error('图片生成视频失败:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * 使用大语言模型生成内容
   * @param {string} prompt - 提示词
   * @param {Object} options - 其他选项
   * @returns {Promise<Object>} - 生成的内容
   */
  async generateContent(prompt, options = {}) {
    try {
      const response = await this.client.post('/api/v1/chat/completions', {
        model: config.models.llm,
        messages: [
          { role: 'user', content: prompt }
        ],
        ...options
      });
      return response.data;
    } catch (error) {
      console.error('内容生成失败:', error.response?.data || error.message);
      throw error;
    }
  }
}

module.exports = new VolcengineService();