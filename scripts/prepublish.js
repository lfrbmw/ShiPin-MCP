/**
 * 发布前准备脚本
 * 在发布到NPM之前执行一些检查和清理工作
 */
const fs = require('fs');
const path = require('path');

console.log('正在执行发布前准备...');

// 检查是否存在.env文件，如果存在，确保它不包含真实的API密钥
const envPath = path.join(__dirname, '../.env');
if (fs.existsSync(envPath)) {
  console.log('检查.env文件...');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  // 检查是否包含真实的API密钥
  if (envContent.includes('4bbde133-8eb1-49d7-bceb-5ed8e641d4bc')) {
    console.error('错误: .env文件包含真实的API密钥，请在发布前将其替换为示例值');
    process.exit(1);
  }
}

// 检查临时目录是否为空
const tempDir = path.join(__dirname, '../temp');
if (fs.existsSync(tempDir)) {
  console.log('清理临时目录...');
  const tempFiles = fs.readdirSync(tempDir);
  if (tempFiles.length > 0) {
    tempFiles.forEach(file => {
      fs.unlinkSync(path.join(tempDir, file));
    });
    console.log(`已删除${tempFiles.length}个临时文件`);
  }
}

// 确保src/config/config.js中的API密钥是示例值
const configPath = path.join(__dirname, '../src/config/config.js');
if (fs.existsSync(configPath)) {
  console.log('检查配置文件...');
  let configContent = fs.readFileSync(configPath, 'utf8');
  
  // 检查是否包含真实的API密钥
  if (configContent.includes('4bbde133-8eb1-49d7-bceb-5ed8e641d4bc')) {
    console.log('替换配置文件中的API密钥为示例值...');
    configContent = configContent.replace('4bbde133-8eb1-49d7-bceb-5ed8e641d4bc', 'YOUR_API_KEY_HERE');
    fs.writeFileSync(configPath, configContent, 'utf8');
  }
}

// 确保.env.example文件存在
const envExamplePath = path.join(__dirname, '../.env.example');
if (!fs.existsSync(envExamplePath)) {
  console.error('错误: .env.example文件不存在，请创建该文件作为环境变量的示例');
  process.exit(1);
}

console.log('发布前准备完成！');