<template>
  <el-container id="home">
    <el-header>
      <div class="title" @click="$router.push({name:'welcome'}).catch(err=>err)">积点商城管理系统</div>
      <el-popconfirm title="是否需要登出?" cancel-button-type="default" @confirm="logout">
        <el-button slot="reference" size="mini">登出</el-button>
      </el-popconfirm>
      <el-avatar v-text="(new Date()).getDate()" icon="el-icon-date" size="small"></el-avatar>
      <el-avatar :src="img" icon="el-icon-user" size="small"></el-avatar>
    </el-header>
    <el-container>
      <el-aside :width="isCollapse?'60px':'300px'">
        <div class="toggle" @click="isCollapse=!isCollapse">| | |</div>
        <el-menu :collapse="isCollapse" :collapse-transition="false" router unique-opened default-active="1"
          background-color="#545c64" text-color="#ffffff" active-text-color="#ffd04b">
          <el-submenu :index="v1.path" v-for="v1 in menuList" :key="v1.id">
            <template slot="title">
              <i :class="iconfont[v1.id]"></i>
              <span v-text="v1.authName"></span>
            </template>
            <el-menu-item :index="v2.path" v-for="v2 in v1.children" :key="v2.id">
              <i class="el-icon-star-on"></i>
              <span v-text="v2.authName"></span>
            </el-menu-item>
          </el-submenu>
        </el-menu>
      </el-aside>
      <el-main :style="{padding: this.$route.name==='welcome'?'0':'20px'}">
        <router-view />
      </el-main>
    </el-container>
    <el-footer></el-footer>
  </el-container>
</template>

<script>
export default {
  data: () => ({
    menuList: [],
    isCollapse: false,
    img: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    iconfont: {
      125: 'iconfont icon-user',
      103: 'iconfont icon-tijikongjian',
      101: 'iconfont icon-shangpin',
      102: 'iconfont icon-danju',
      145: 'iconfont icon-baobiao'
    }
  }),
  methods: {
    logout () {
      window.sessionStorage.removeItem('token')
      this.$router.push({
        name: 'login'
      })
    },
    async getMenuList () {
      var {
        data
      } = await this.$http.get('menus')
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.menuList = data.data
        console.log(data.data)
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    }
  },
  created () {
    this.getMenuList()
  }
}
</script>

<style lang="less" scoped>
  #home {
    position: relative;
    width: 100%;
    height: 100vh;

    .el-header {
      background: #373D41;

      .title {
        color: #ffffff;
        display: inline-block;
        line-height: 60px;
        cursor: pointer;
      }

      .el-avatar {
        margin-right: 16px;
        color: #606266;
        background: #ffffff;
        cursor: pointer;
      }

      .el-avatar,
      .el-button {
        float: right;
        margin-top: 16px;
      }
    }

    .el-aside {
      background: #333744;

      .toggle {
        color: #ffffff;
        text-align: center;
        height: 56px;
        line-height: 56px;
        cursor: pointer;
      }

      .el-menu {
        width: 100%;

        i {
          margin-right: 20px;
        }
      }
    }

    .el-main {
      background: #eaedf1;
    }

    .el-footer {
      height: 30px !important;
      background: #373D41;
    }
  }
</style>
