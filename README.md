# ShiPin MCP - 视频制作工具

一个基于火山引擎方舟API和MCP（Model Context Protocol）协议的AI工具服务器，专注于视频制作领域，提供一系列强大的多模态内容生成工具。

## 功能特性

- **文生图**：根据文本描述生成高质量图片
- **文字生成语音**：根据文字生成TTS语音播报
- **文生视频**：根据文本描述生成视频内容
- **图生视频**：基于图片和文本描述生成动态视频
- **一键式视频内容生成**：为指定主题生成包含详细信息、图片、语音解说和视频的完整短视频

## 安装

```bash
npm install @lucianaib/shipin-mcp
```

## 使用方法

### 作为独立服务器运行

```bash
# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑.env文件，添加你的火山引擎方舟API密钥

# 启动服务器
npm start
```

### 作为库集成到你的项目

```javascript
const ShipinMCP = require('@lucianaib/shipin-mcp');

// 创建并启动MCP服务器
const server = new ShipinMCP();
server.start();
```

## 在支持MCP的客户端中使用

本工具可以在支持MCP协议的客户端中使用，如CodeBuddy、Cursor等。

1. 在客户端中安装MCP插件：`@lucianaib/shipin-mcp`
2. 连接到MCP服务器
3. 使用以下工具：
   - `text_to_image`: 文本生成图片
   - `text_to_speech`: 文本生成语音
   - `text_to_video`: 文本生成视频
   - `image_to_video`: 图片生成视频
   - `generate_video_content`: 生成完整视频内容

## API参考

### 文本生成图片

```javascript
// 示例请求
{
  "tool": "text_to_image",
  "arguments": {
    "prompt": "一只可爱的小猫在草地上玩耍",
    "negative_prompt": "模糊，低质量",
    "width": 512,
    "height": 512
  }
}
```

### 文本生成语音

```javascript
// 示例请求
{
  "tool": "text_to_speech",
  "arguments": {
    "text": "欢迎使用视频制作工具，这是一段示例语音。",
    "voice_id": "female_01",
    "speed": 1.0
  }
}
```

### 文本生成视频

```javascript
// 示例请求
{
  "tool": "text_to_video",
  "arguments": {
    "prompt": "日落时分，海浪轻轻拍打着沙滩",
    "negative_prompt": "模糊，低质量",
    "duration": 5
  }
}
```

### 图片生成视频

```javascript
// 示例请求
{
  "tool": "image_to_video",
  "arguments": {
    "image_url": "https://example.com/image.jpg",
    "prompt": "将这张图片变成一段流畅的视频",
    "duration": 5
  }
}
```

### 生成完整视频内容

```javascript
// 示例请求
{
  "tool": "generate_video_content",
  "arguments": {
    "topic": "人工智能的未来发展",
    "style": "教育",
    "duration": 30
  }
}
```

## 配置选项

在 `.env` 文件中配置以下选项：

```
# 火山引擎方舟API配置
VOLC_API_KEY=YOUR_API_KEY_HERE

# 服务器配置
PORT=3000
```

## 许可证

MIT

## 作者

@lucianaib