module.exports = {
  publicPath: '/2021/0603/',
  devServer: {
    port: 80,
    open: true
  },
  chainWebpack: (config) => {
    config.when(global.process.env.NODE_ENV === 'development', (config) => {})
    config.when(global.process.env.NODE_ENV === 'production', (config) => {})
  }
}
