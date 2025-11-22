<template>
  <div id="users">
    <el-backtop></el-backtop>
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{name:'welcome'}" replace>首页</el-breadcrumb-item>
      <el-breadcrumb-item>用户管理</el-breadcrumb-item>
      <el-breadcrumb-item>用户列表</el-breadcrumb-item>
    </el-breadcrumb>
    <el-card shadow="hover">
      <div slot="header">
        <el-input placeholder="请输入内容" v-model.trim="queryInfo.query" clearable @clear="getUserList">
          <el-button slot="append" icon="el-icon-search" @click="getUserList"></el-button>
        </el-input>
        <el-button type="primary" @click="addUsers">添加用户</el-button>
      </div>
      <el-table :data="userList" stripe border>
        <el-table-column type="index" align="center"></el-table-column>
        <el-table-column prop="username" label="姓名" sortable></el-table-column>
        <el-table-column prop="email" label="邮箱" sortable></el-table-column>
        <el-table-column prop="mobile" label="电话" sortable></el-table-column>
        <el-table-column prop="role_name" label="角色" sortable></el-table-column>
        <el-table-column label="状态" align="center">
          <template slot-scope="scope">
            <el-switch v-model.trim="scope.row.mg_state" @change="stateChange(scope.row)" active-color="#13ce66"
              inactive-color="#ff4949"></el-switch>
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="190px" align="center">
          <template slot-scope="scope">
            <el-button type="primary" size="mini" icon="el-icon-edit" @click="editUsers(scope.row.id)"></el-button>
            <el-button type="danger" size="mini" icon="el-icon-delete" @click="delUsers(scope.row.id)"></el-button>
            <el-tooltip placement="left" effect="light" content="分配角色" :enterable="false">
              <el-button type="warning" size="mini" icon="el-icon-setting" @click="setRole(scope.row)"></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination layout="jumper,prev,pager,next,->,sizes,total" :current-page="queryInfo.pagenum"
        :page-size="queryInfo.pagesize" :page-sizes="[1,3,5,10]" :pager-count="19" :total="total" background
        @current-change="currentChange" @size-change="sizeChange"></el-pagination>
    </el-card>
    <el-dialog :title="isEdited?'编辑用户':'添加用户'" destroy-on-close :visible.sync="isDialog" @close="offDialog">
      <el-form :model="users" :rules="rules" ref="form" label-width="auto" status-icon>
        <el-form-item label="姓名" :prop="isEdited?'':'username'">
          <el-input placeholder="请输入姓名" v-model.trim="users.username" clearable :disabled="isEdited"></el-input>
        </el-form-item>
        <el-form-item label="密码" :prop="isEdited?'':'password'">
          <el-input placeholder="请输入密码" v-model.trim="users.password" clearable show-password :disabled="isEdited">
          </el-input>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input placeholder="请输入邮箱" v-model.trim="users.email" clearable></el-input>
        </el-form-item>
        <el-form-item label="电话" prop="mobile">
          <el-input placeholder="请输入电话" v-model.trim="users.mobile" clearable></el-input>
        </el-form-item>
      </el-form>
      <template slot="footer">
        <el-button @click="isDialog=false">取消</el-button>
        <el-button type="primary" @click="mapUsers">确定</el-button>
      </template>
    </el-dialog>
    <el-dialog title="分配角色" destroy-on-close :visible.sync="isDialog1" @close="offDialog1">
      <el-form :model="roles" label-width="auto" status-icon>
        <el-form-item label="当前的姓名">
          <el-input placeholder="请输入姓名" v-model.trim="roles.username" disabled></el-input>
        </el-form-item>
        <el-form-item label="当前的角色">
          <el-input placeholder="请输入角色" v-model.trim="roles.role_name" disabled></el-input>
        </el-form-item>
        <el-form-item label="分配新角色" required>
          <el-select v-model.trim="roles.role_id" filterable clearable>
            <el-option v-for="item in roleList" :key="item.id" :value="item.id" :label="item.roleName"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template slot="footer">
        <el-button @click="isDialog1=false">取消</el-button>
        <el-button type="primary" @click="mapRole">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data: () => {
    var emails = (rule, value, callback) => {
      /^\w+@\w+(\.\w+)+$/.test(value) ? callback() : callback(new Error('邮箱地址不合法。'))
    }
    var mobiles = (rule, value, callback) => {
      /^1[34578]\d{9}$/.test(value) ? callback() : callback(new Error('电话号码不合法。'))
    }
    return {
      isDialog: false,
      isDialog1: false,
      isEdited: false,
      queryInfo: {
        query: '',
        pagenum: 1,
        pagesize: 10
      },
      total: 0,
      userList: [],
      roleList: [],
      users: {
        username: '',
        password: '',
        email: '',
        mobile: ''
      },
      roles: {
        username: '',
        role_name: '',
        id: 0,
        role_id: ''
      },
      rules: {
        username: [{
          required: true,
          message: '姓名是必填项。'
        }, {
          min: 3,
          max: 10,
          message: '姓名长度是 3 到 10 个字符。'
        }],
        password: [{
          required: true,
          message: '密码是必填项。'
        }, {
          min: 6,
          max: 15,
          message: '密码长度是 6 到 15 个字符。'
        }],
        email: [{
          required: true,
          message: '邮箱是必填项。'
        }, {
          validator: emails
        }],
        mobile: [{
          required: true,
          message: '电话是必填项。'
        }, {
          validator: mobiles
        }]
      }
    }
  },
  methods: {
    async getUserList () {
      var {
        data
      } = await this.$http.get('users', {
        params: this.queryInfo
      })
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.total = data.data.total
        this.userList = data.data.users
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    },
    currentChange (val) {
      this.queryInfo.pagenum = val
      this.getUserList()
    },
    sizeChange (val) {
      this.queryInfo.pagesize = val
      this.getUserList()
    },
    async stateChange (val) {
      var {
        data
      } = await this.$http.put(`users/${val.id}/state/${val.mg_state}`)
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
        val.mg_state = !val.mg_state
      }
    },
    addUsers () {
      this.isEdited = false
      this.isDialog = true
    },
    async editUsers (id) {
      var {
        data
      } = await this.$http.get(`users/${id}`)
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.users.id = data.data.id
        this.users.username = data.data.username
        this.users.mobile = data.data.mobile
        this.users.email = data.data.email
        this.users.password = '*'
        this.isEdited = true
        this.isDialog = true
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg.message
        })
      }
    },
    mapUsers () {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if (!this.isEdited) {
            var {
              data: data1
            } = await this.$http.post('users', this.users)
            if (data1.meta.status === 201) {
              this.$message({
                type: 'success',
                showClose: true,
                message: data1.meta.msg
              })
              this.isDialog = false
              this.getUserList()
            } else {
              this.$message({
                type: 'warning',
                showClose: true,
                message: data1.meta.msg
              })
            }
          } else {
            var {
              data: data2
            } = await this.$http.put(`users/${this.users.id}`, {
              mobile: this.users.mobile,
              email: this.users.email
            })
            if (data2.meta.status === 200) {
              this.$message({
                type: 'success',
                showClose: true,
                message: data2.meta.msg
              })
              this.isDialog = false
              this.getUserList()
            } else {
              this.$message({
                type: 'warning',
                showClose: true,
                message: data2.meta.msg
              })
            }
          }
        } else {
          this.$message({
            type: 'error',
            showClose: true,
            message: '格式填写错误'
          })
        }
      })
    },
    delUsers (id) {
      this.$msgbox({
        message: '此操作将永久删除该用户,是否继续?',
        title: '删除用户',
        type: 'warning',
        center: true,
        showCancelButton: true
      }).then(async () => {
        var {
          data
        } = await this.$http.delete(`users/${id}`)
        if (data.meta.status === 200) {
          this.$message({
            type: 'success',
            showClose: true,
            message: data.meta.msg
          })
          this.getUserList()
        } else {
          this.$message({
            type: 'error',
            showClose: true,
            message: data.meta.msg
          })
        }
      }).catch((err) => err)
    },
    offDialog () {
      delete this.users.id
      this.users.username = ''
      this.users.mobile = ''
      this.users.email = ''
      this.users.password = ''
    },
    async setRole (user) {
      var {
        data
      } = await this.$http.get('roles')
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.roles.id = user.id
        this.roles.username = user.username
        this.roles.role_name = user.role_name
        this.roles.role_id = ''
        this.roleList = data.data
        this.isDialog1 = true
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    },
    async mapRole () {
      if (this.roles.role_id) {
        var {
          data
        } = await this.$http.put(`users/${this.roles.id}/role`, {
          rid: this.roles.role_id
        })
        if (data.meta.status === 200) {
          this.$message({
            type: 'success',
            showClose: true,
            message: data.meta.msg
          })
          this.isDialog1 = false
          this.getUserList()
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
          message: '分配新角色未填'
        })
      }
    },
    offDialog1 () {
      this.roles.id = 0
      this.roles.username = ''
      this.roles.role_name = ''
      this.roles.role_id = ''
    }
  },
  created () {
    this.getUserList()
  }
}
</script>

<style lang="less" scoped>
  #users {
    position: relative;
    width: 100%;

    .el-card {
      margin-top: 20px;

      .el-card__header>div {
        white-space: nowrap;

        .el-input {
          width: 33%;
          margin-right: 20px;
        }
      }

      .el-pagination {
        padding-top: 20px;
      }
    }
  }
</style>
