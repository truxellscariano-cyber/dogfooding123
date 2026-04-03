const sendPasswordResetEmail = async (email, resetToken, resetUrl) {
  const resetLink = `${resetUrl}?token=${resetToken}`;
  
  console.log('\n========================================');
  console.log('      密码重置邮件 (模拟)');
  console.log('========================================');
  console.log(`收件人: ${email}`);
  console.log(`主题: 密码重置请求`);
  console.log('----------------------------------------');
  console.log('邮件内容:');
  console.log(`您好，`);
  console.log('');
  console.log('我们收到了您的密码重置请求。请点击以下链接重置您的密码：');
  console.log('');
  console.log(`${resetLink}`);
  console.log('');
  console.log('此链接将在1小时后失效。');
  console.log('如果您没有请求重置密码，请忽略此邮件。');
  console.log('');
  console.log('重置Token:', resetToken);
  console.log('========================================\n');

  return {
    success: true,
    message: '密码重置邮件已发送（打印到控制台）',
    resetLink,
    resetToken
  };
};

module.exports = {
  sendPasswordResetEmail
};
