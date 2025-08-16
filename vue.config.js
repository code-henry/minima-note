const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: [
    'vuetify'
  ],
  pwa:{
    iconPaths:{
      favicon32: "favicon.ico",
    }
  }
})
