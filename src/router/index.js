import Vue from 'vue'
import VueRouter from 'vue-router'
import home from '@/views/home.vue'
import about from '@/views/about.vue'
import login from '@/views/login.vue'
import categories from '@/components/categories.vue'
import goods from '@/components/goods.vue'
import goodsadd from '@/components/goodsadd.vue'
import orders from '@/components/orders.vue'
import params from '@/components/params.vue'
import reports from '@/components/reports.vue'
import rights from '@/components/rights.vue'
import roles from '@/components/roles.vue'
import users from '@/components/users.vue'
import welcome from '@/components/welcome.vue'

Vue.use(VueRouter)
const router = new VueRouter({
  routes: [{
    path: '/',
    redirect: '/home'
  }, {
    name: 'home',
    path: '/home',
    redirect: '/welcome',
    component: home,
    children: [{
      name: 'categories',
      path: '/categories',
      component: categories
    }, {
      name: 'goods',
      path: '/goods',
      component: goods
    }, {
      name: 'goodsadd',
      path: '/goodsadd',
      component: goodsadd
    }, {
      name: 'orders',
      path: '/orders',
      component: orders
    }, {
      name: 'params',
      path: '/params',
      component: params
    }, {
      name: 'reports',
      path: '/reports',
      component: reports
    }, {
      name: 'rights',
      path: '/rights',
      component: rights
    }, {
      name: 'roles',
      path: '/roles',
      component: roles
    }, {
      name: 'users',
      path: '/users',
      component: users
    }, {
      name: 'welcome',
      path: '/welcome',
      component: welcome
    }]
  }, {
    name: 'about',
    path: '/about',
    component: about
  }, {
    name: 'login',
    path: '/login',
    component: login
  }]
})
router.beforeEach((to, from, next) => {
  if (to.path === '/login') {
    next()
  } else {
    if (window.sessionStorage.getItem('token')) {
      next()
    } else {
      next('/login')
    }
  }
})
export default router
