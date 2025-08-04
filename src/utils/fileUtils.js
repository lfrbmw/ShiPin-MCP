/**
 * 文件工具函数
 * 处理文件相关的操作
 */
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

// 将回调函数转换为Promise
const writeFileAsync = promisify(fs.writeFile);
const readFileAsync = promisify(fs.readFile);
const mkdirAsync = promisify(fs.mkdir);

/**
 * 保存文件到本地
 * @param {Buffer|string} data - 文件数据
 * @param {string} filePath - 保存路径
 * @returns {Promise<string>} - 保存的文件路径
 */
async function saveFile(data, filePath) {
  try {
    // 确保目录存在
    const dir = path.dirname(filePath);
    await ensureDirectoryExists(dir);
    
    // 写入文件
    await writeFileAsync(filePath, data);
    return filePath;
  } catch (error) {
    console.error('保存文件失败:', error);
    throw error;
  }
}

/**
 * 确保目录存在，如果不存在则创建
 * @param {string} directory - 目录路径
 */
async function ensureDirectoryExists(directory) {
  try {
    await mkdirAsync(directory, { recursive: true });
  } catch (error) {
    // 如果目录已存在，忽略错误
    if (error.code !== 'EEXIST') {
      throw error;
    }
  }
}

/**
 * 从URL下载文件
 * @param {string} url - 文件URL
 * @param {string} outputPath - 保存路径
 * @returns {Promise<string>} - 保存的文件路径
 */
async function downloadFile(url, outputPath) {
  const axios = require('axios');
  try {
    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'arraybuffer'
    });
    
    await saveFile(response.data, outputPath);
    return outputPath;
  } catch (error) {
    console.error('下载文件失败:', error);
    throw error;
  }
}

module.exports = {
  saveFile,
  ensureDirectoryExists,
  downloadFile,
  readFileAsync
};