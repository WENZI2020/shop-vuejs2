const productPlugins = []
if (global.process.env.NODE_ENV === 'development') {}
if (global.process.env.NODE_ENV === 'production') {
  productPlugins.push('transform-remove-console')
}

module.exports = {
  presets: [
    '@vue/cli-plugin-babel/preset'
  ],
  plugins: [
    ...productPlugins
  ]
}
