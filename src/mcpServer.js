/**
 * MCP服务器实现
 * 基于Model Context Protocol协议的服务器
 */
const express = require('express');
const bodyParser = require('body-parser');
const config = require('./config/config');
const volcengineService = require('./services/volcengineService');
const path = require('path');
const fs = require('fs');
const { saveFile, downloadFile } = require('./utils/fileUtils');

class MCPServer {
  constructor() {
    this.app = express();
    this.port = config.server.port;
    this.setupMiddleware();
    this.setupRoutes();
    this.tempDir = path.join(__dirname, '../temp');
    
    // 确保临时目录存在
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  setupMiddleware() {
    this.app.use(bodyParser.json({ limit: '50mb' }));
    this.app.use(express.static(path.join(__dirname, '../public')));
  }

  setupRoutes() {
    // MCP协议路由
    this.app.post('/mcp/v1/tools', this.handleToolsRequest.bind(this));
    this.app.get('/mcp/v1/resources/:resourceId', this.handleResourceRequest.bind(this));
    this.app.get('/mcp/v1/manifest', this.handleManifestRequest.bind(this));
    
    // 健康检查
    this.app.get('/health', (req, res) => {
      res.status(200).json({ status: 'ok' });
    });
  }

  /**
   * 处理工具请求
   */
  async handleToolsRequest(req, res) {
    try {
      const { tool, arguments: args } = req.body;
      
      // 根据工具名称调用相应的处理函数
      switch (tool) {
        case 'text_to_image':
          return await this.handleTextToImage(args, res);
        case 'text_to_speech':
          return await this.handleTextToSpeech(args, res);
        case 'text_to_video':
          return await this.handleTextToVideo(args, res);
        case 'image_to_video':
          return await this.handleImageToVideo(args, res);
        case 'generate_video_content':
          return await this.handleGenerateVideoContent(args, res);
        default:
          return res.status(400).json({ error: `不支持的工具: ${tool}` });
      }
    } catch (error) {
      console.error('工具请求处理失败:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * 处理资源请求
   */
  async handleResourceRequest(req, res) {
    try {
      const { resourceId } = req.params;
      
      // 检查资源是否存在
      const resourcePath = path.join(this.tempDir, resourceId);
      if (!fs.existsSync(resourcePath)) {
        return res.status(404).json({ error: '资源不存在' });
      }
      
      // 返回资源
      res.sendFile(resourcePath);
    } catch (error) {
      console.error('资源请求处理失败:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * 处理清单请求
   */
  handleManifestRequest(req, res) {
    const manifest = {
      schema_version: "v1",
      name_for_human: "视频制作助手",
      name_for_model: "shipin-mcp",
      description_for_human: "一个基于火山引擎方舟API的视频制作工具，提供文生图、文字生成语音、文生视频、图生视频等功能。",
      description_for_model: "这是一个视频制作MCP服务器，提供多种视频内容生成工具，包括文本生成图片、文本生成语音、文本生成视频、图片生成视频等功能。",
      auth: {
        type: "none"
      },
      api: {
        type: "openapi",
        url: `http://localhost:${this.port}/openapi.json`
      },
      tools: [
        {
          name: "text_to_image",
          description: "根据文本描述生成图片",
          input_schema: {
            type: "object",
            properties: {
              prompt: {
                type: "string",
                description: "图片描述文本"
              },
              negative_prompt: {
                type: "string",
                description: "不希望出现在图片中的元素描述",
                optional: true
              },
              width: {
                type: "integer",
                description: "图片宽度",
                optional: true,
                default: 512
              },
              height: {
                type: "integer",
                description: "图片高度",
                optional: true,
                default: 512
              }
            },
            required: ["prompt"]
          }
        },
        {
          name: "text_to_speech",
          description: "将文本转换为语音",
          input_schema: {
            type: "object",
            properties: {
              text: {
                type: "string",
                description: "需要转换为语音的文本"
              },
              voice_id: {
                type: "string",
                description: "语音ID，用于指定音色",
                optional: true
              },
              speed: {
                type: "number",
                description: "语速，范围0.5-2.0",
                optional: true,
                default: 1.0
              }
            },
            required: ["text"]
          }
        },
        {
          name: "text_to_video",
          description: "根据文本描述生成视频",
          input_schema: {
            type: "object",
            properties: {
              prompt: {
                type: "string",
                description: "视频描述文本"
              },
              negative_prompt: {
                type: "string",
                description: "不希望出现在视频中的元素描述",
                optional: true
              },
              duration: {
                type: "integer",
                description: "视频时长（秒）",
                optional: true,
                default: 3
              }
            },
            required: ["prompt"]
          }
        },
        {
          name: "image_to_video",
          description: "将图片转换为视频",
          input_schema: {
            type: "object",
            properties: {
              image_url: {
                type: "string",
                description: "图片URL"
              },
              prompt: {
                type: "string",
                description: "视频描述文本",
                optional: true
              },
              duration: {
                type: "integer",
                description: "视频时长（秒）",
                optional: true,
                default: 3
              }
            },
            required: ["image_url"]
          }
        },
        {
          name: "generate_video_content",
          description: "为指定主题生成完整的视频内容，包括文案、图片、语音和视频",
          input_schema: {
            type: "object",
            properties: {
              topic: {
                type: "string",
                description: "视频主题"
              },
              style: {
                type: "string",
                description: "视频风格，如'教育'、'娱乐'、'科技'等",
                optional: true
              },
              duration: {
                type: "integer",
                description: "视频时长（秒）",
                optional: true,
                default: 30
              }
            },
            required: ["topic"]
          }
        }
      ]
    };
    
    res.json(manifest);
  }

  /**
   * 处理文本生成图片请求
   */
  async handleTextToImage(args, res) {
    try {
      const { prompt, negative_prompt, width = 512, height = 512 } = args;
      
      // 调用火山引擎API生成图片
      const result = await volcengineService.textToImage(prompt, {
        negative_prompt,
        width,
        height
      });
      
      // 保存图片到临时目录
      const imageUrl = result.image_url;
      const fileName = `image_${Date.now()}.png`;
      const filePath = path.join(this.tempDir, fileName);
      
      await downloadFile(imageUrl, filePath);
      
      // 返回结果
      res.json({
        result: {
          image_url: `/mcp/v1/resources/${fileName}`,
          prompt,
          width,
          height
        }
      });
    } catch (error) {
      console.error('文本生成图片失败:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * 处理文本生成语音请求
   */
  async handleTextToSpeech(args, res) {
    try {
      const { text, voice_id, speed = 1.0 } = args;
      
      // 调用火山引擎API生成语音
      const result = await volcengineService.textToSpeech(text, {
        voice_id,
        speed
      });
      
      // 保存语音到临时目录
      const audioUrl = result.audio_url;
      const fileName = `speech_${Date.now()}.mp3`;
      const filePath = path.join(this.tempDir, fileName);
      
      await downloadFile(audioUrl, filePath);
      
      // 返回结果
      res.json({
        result: {
          audio_url: `/mcp/v1/resources/${fileName}`,
          text,
          duration: result.duration || 0
        }
      });
    } catch (error) {
      console.error('文本生成语音失败:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * 处理文本生成视频请求
   */
  async handleTextToVideo(args, res) {
    try {
      const { prompt, negative_prompt, duration = 3 } = args;
      
      // 调用火山引擎API生成视频
      const result = await volcengineService.textToVideo(prompt, {
        negative_prompt,
        duration
      });
      
      // 保存视频到临时目录
      const videoUrl = result.video_url;
      const fileName = `video_${Date.now()}.mp4`;
      const filePath = path.join(this.tempDir, fileName);
      
      await downloadFile(videoUrl, filePath);
      
      // 返回结果
      res.json({
        result: {
          video_url: `/mcp/v1/resources/${fileName}`,
          prompt,
          duration
        }
      });
    } catch (error) {
      console.error('文本生成视频失败:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * 处理图片生成视频请求
   */
  async handleImageToVideo(args, res) {
    try {
      const { image_url, prompt, duration = 3 } = args;
      
      // 调用火山引擎API生成视频
      const result = await volcengineService.imageToVideo(image_url, prompt, {
        duration
      });
      
      // 保存视频到临时目录
      const videoUrl = result.video_url;
      const fileName = `video_${Date.now()}.mp4`;
      const filePath = path.join(this.tempDir, fileName);
      
      await downloadFile(videoUrl, filePath);
      
      // 返回结果
      res.json({
        result: {
          video_url: `/mcp/v1/resources/${fileName}`,
          prompt,
          duration
        }
      });
    } catch (error) {
      console.error('图片生成视频失败:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * 处理生成视频内容请求
   * 这是一个复合功能，包括生成文案、图片、语音和视频
   */
  async handleGenerateVideoContent(args, res) {
    try {
      const { topic, style = '教育', duration = 30 } = args;
      
      // 1. 使用大语言模型生成视频文案
      const scriptPrompt = `请为一个关于"${topic}"的${style}风格短视频编写一段简短的文案，时长大约${duration}秒。`;
      const scriptResult = await volcengineService.generateContent(scriptPrompt);
      const script = scriptResult.choices[0].message.content;
      
      // 2. 生成配图
      const imagePrompt = `关于"${topic}"的高质量图片，${style}风格`;
      const imageResult = await volcengineService.textToImage(imagePrompt);
      const imageUrl = imageResult.image_url;
      const imageName = `image_${Date.now()}.png`;
      const imagePath = path.join(this.tempDir, imageName);
      await downloadFile(imageUrl, imagePath);
      
      // 3. 生成语音解说
      const speechResult = await volcengineService.textToSpeech(script);
      const speechUrl = speechResult.audio_url;
      const speechName = `speech_${Date.now()}.mp3`;
      const speechPath = path.join(this.tempDir, speechName);
      await downloadFile(speechUrl, speechPath);
      
      // 4. 生成视频
      const videoPrompt = `关于"${topic}"的${style}风格视频`;
      const videoResult = await volcengineService.imageToVideo(
        `/mcp/v1/resources/${imageName}`, 
        videoPrompt,
        { duration }
      );
      const videoUrl = videoResult.video_url;
      const videoName = `video_${Date.now()}.mp4`;
      const videoPath = path.join(this.tempDir, videoName);
      await downloadFile(videoUrl, videoPath);
      
      // 返回结果
      res.json({
        result: {
          topic,
          style,
          script,
          image_url: `/mcp/v1/resources/${imageName}`,
          speech_url: `/mcp/v1/resources/${speechName}`,
          video_url: `/mcp/v1/resources/${videoName}`,
          duration
        }
      });
    } catch (error) {
      console.error('生成视频内容失败:', error);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * 启动服务器
   */
  start() {
    this.server = this.app.listen(this.port, () => {
      console.log(`MCP服务器已启动，监听端口: ${this.port}`);
    });
    return this.server;
  }

  /**
   * 停止服务器
   */
  stop() {
    if (this.server) {
      this.server.close();
      console.log('MCP服务器已停止');
    }
  }
}

module.exports = MCPServer;