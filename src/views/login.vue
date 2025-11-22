<template>
  <div id="login">
    <el-carousel height="100vh" direction="vertical">
      <el-carousel-item v-for="v, i in bgimg" :key="i">
        <el-image :src="v" fit="cover"></el-image>
      </el-carousel-item>
    </el-carousel>
    <el-form :model="login" :rules="rules" ref="form" status-icon>
      <div class="title">安全登录</div>
      <el-form-item prop="username" class="ipt1">
        <el-input prefix-icon="iconfont icon-user" placeholder="请输入用户名" v-model.trim="login.username" clearable
          @keyup.enter.native="logins"></el-input>
      </el-form-item>
      <el-form-item prop="password">
        <el-input prefix-icon="iconfont icon-3702mima" placeholder="请输入密码" v-model.trim="login.password" clearable
          show-password @keyup.enter.native="logins"></el-input>
      </el-form-item>
      <el-form-item class="btns">
        <el-button type="primary" @click="logins" :loading="isloading">登录</el-button>
        <el-button @click="$refs.form.resetFields()">重置</el-button>
      </el-form-item>
      <p class="others">去注册账号</p>
    </el-form>
  </div>
</template>

<script>
export default {
  data: () => ({
    isloading: false,
    login: {
      username: 'admin',
      password: '123456'
    },
    bgimg: [
      require('../assets/bg1.png'),
      require('../assets/bg2.png'),
      'https://cube.elemecdn.com/6/94/4d3ea53c084bad6931a56d5158a48jpeg.jpeg'
    ],
    rules: {
      username: [{
        required: true,
        message: '用户名是必填项。'
      }, {
        min: 3,
        max: 10,
        message: '用户名长度是 3 到 10 个字符。'
      }],
      password: [{
        required: true,
        message: '密码是必填项。'
      }, {
        min: 6,
        max: 15,
        message: '密码长度是 6 到 15 个字符。'
      }]
    }
  }),
  methods: {
    logins () {
      this.isloading = true
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          var {
            data
          } = await this.$http.post('login', this.login)
          if (data.meta.status === 200) {
            this.$message({
              type: 'success',
              showClose: true,
              message: data.meta.msg
            })
            console.log(data.data)
            window.sessionStorage.setItem('token', data.data.token)
            this.$router.push({
              name: 'home'
            })
          } else {
            this.$message({
              type: 'warning',
              showClose: true,
              message: data.meta.msg
            })
          }
        } else {
          this.$message({
            type: 'error',
            showClose: true,
            message: '格式填写错误'
          })
        }
        this.isloading = false
      })
    }
  }
}
</script>

<style lang="less" scoped>
  #login {
    position: relative;
    width: 100%;
    height: 100vh;
    background: #99a9bf;

    .el-image {
      width: 100%;
      height: 100vh;
    }

    .el-form {
      position: absolute;
      margin: 0 auto;
      z-index: 10;
      top: 52%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 380px;
      height: 328px;
      background: #ffffff;
      padding: 22px 60px 0;
      border-radius: 15px;

      .title {
        text-align: center;
        font-size: 29px;
        color: #87CEEB;
        letter-spacing: 10px;
      }

      .ipt1 {
        margin: 39px 0 30px;
      }

      .btns {
        width: 100%;
        margin: 30px 0 14px;

        .el-button {
          width: 170px;
        }

        .el-button:last-of-type {
          float: right;
        }
      }

      .others {
        float: right;
        font-size: 12px;
        color: #606266;
        cursor: pointer;
      }
    }
  }
</style>
