import '@/assets/reset.css'
import '@/assets/font1/iconfont.css'
import '@/assets/font2/iconfont.css'
import 'element-ui/lib/theme-chalk/index.css'
import 'nprogress/nprogress.css'
import 'quill/dist/quill.core.css'
import 'quill/dist/quill.snow.css'
import 'quill/dist/quill.bubble.css'
import Vue from 'vue'
import App from '@/App.vue'
import router from '@/router/index.js'
import store from '@/store/index.js'
import axios from 'axios'
import * as echarts from 'echarts'
import moment from 'moment'
import ElementUI from 'element-ui'
import NProgress from 'nprogress'
import Treetable from 'vue-table-with-tree-grid'
import QuillEditor from 'vue-quill-editor'
window.document.title = '积点商城管理系统'
axios.defaults.baseURL = 'https://www.liulongbin.top:8888/api/private/v1/'
axios.interceptors.request.use((config) => {
  NProgress.start()
  config.headers.Authorization = window.sessionStorage.getItem('token')
  return config
})
axios.interceptors.response.use((config) => {
  NProgress.done()
  return config
})
Vue.config.productionTip = true
Vue.prototype.$http = axios
Vue.prototype.$echarts = echarts
Vue.prototype.$datetime = moment

Vue.use(ElementUI)
Vue.use(Treetable)
Vue.use(QuillEditor)
new Vue({
  router,
  store,
  render: (h) => h(App)
}).$mount('#app')
