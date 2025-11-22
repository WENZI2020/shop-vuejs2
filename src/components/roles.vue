<template>
  <div id="roles">
    <el-backtop></el-backtop>
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{name:'welcome'}" replace>首页</el-breadcrumb-item>
      <el-breadcrumb-item>权限管理</el-breadcrumb-item>
      <el-breadcrumb-item>角色列表</el-breadcrumb-item>
    </el-breadcrumb>
    <el-card shadow="hover">
      <div slot="header">
        <el-button type="primary" @click="addRole">添加角色</el-button>
      </div>
      <el-table :data="roleList" stripe border>
        <el-table-column type="expand">
          <template slot-scope="scope">
            <el-row class="el-rt-1" type="flex" v-for="v1 in scope.row.children" :key="v1.id" v-cloak>
              <el-col :span="5">
                <el-tag class="el-rt-2" hit closable effect="plain" size="medium" @close="delRights(scope.row,v1.id)">
                  {{v1.authName}}
                </el-tag>
                <i class="el-icon-caret-right"></i>
              </el-col>
              <el-col :span="19">
                <el-row type="flex" v-for="v2 in v1.children" :key="v2.id">
                  <el-col :span="6">
                    <el-tag hit closable effect="plain" type="warning" size="medium"
                      @close="delRights(scope.row,v2.id)">{{v2.authName}}</el-tag>
                    <i class="el-icon-caret-right"></i>
                  </el-col>
                  <el-col :span="18">
                    <el-tag hit closable effect="plain" type="danger" size="medium" v-for="v3 in v2.children"
                      :key="v3.id" @close="delRights(scope.row,v3.id)">{{v3.authName}}</el-tag>
                  </el-col>
                </el-row>
              </el-col>
            </el-row>
          </template>
        </el-table-column>
        <el-table-column type="index" align="center"></el-table-column>
        <el-table-column prop="roleName" label="角色名称" sortable></el-table-column>
        <el-table-column prop="roleDesc" label="角色描述" sortable></el-table-column>
        <el-table-column label="操作" fixed="right" width="305px" align="center">
          <template slot-scope="scope">
            <el-button type="primary" size="mini" icon="el-icon-edit" @click="editRole(scope.row.id)">编辑</el-button>
            <el-button type="danger" size="mini" icon="el-icon-delete" @click="delRole(scope.row.id)">删除</el-button>
            <el-button type="warning" size="mini" icon="el-icon-setting" @click="setRights(scope.row)">分配权限</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    <el-dialog :title="isEdited?'编辑角色':'添加角色'" destroy-on-close :visible.sync="isDialog" @close="offDialog">
      <el-form :model="roles" :rules="rules" ref="form" label-width="auto" status-icon>
        <el-form-item label="角色名称" :prop="isEdited?'':'roleName'">
          <el-input placeholder="请输入角色名称" v-model.trim="roles.roleName" clearable :disabled="isEdited"></el-input>
        </el-form-item>
        <el-form-item label="角色描述" prop="roleDesc">
          <el-input placeholder="请输入角色描述" v-model.trim="roles.roleDesc" clearable>
          </el-input>
        </el-form-item>
      </el-form>
      <template slot="footer">
        <el-button @click="isDialog=false">取消</el-button>
        <el-button type="primary" @click="mapRole">确定</el-button>
      </template>
    </el-dialog>
    <el-drawer title="分配权限" destroy-on-close :visible.sync="isDrawer" @close="offDrawer">
      <el-tree :data="rightsList" :default-checked-keys="checkedKeys" :props="{label:'authName',children:'children'}"
        node-key="id" ref="tree" default-expand-all show-checkbox></el-tree>
      <div class="footer">
        <el-button @click="$refs.tree.setCheckedKeys([])">清空</el-button>
        <el-button @click="isDrawer=false">取消</el-button>
        <el-button type="primary" @click="mapRights">确定</el-button>
      </div>
    </el-drawer>
  </div>
</template>

<script>
export default {
  data: () => ({
    isDialog: false,
    isDrawer: false,
    isEdited: false,
    roleList: [],
    rightsList: [],
    ids: null,
    checkedKeys: [],
    roles: {
      roleName: '',
      roleDesc: ''
    },
    rules: {
      roleName: [{
        required: true,
        message: '角色名称是必填项。'
      }],
      roleDesc: [{
        required: true,
        message: '角色描述是必填项。'
      }]
    }
  }),
  methods: {
    async getRightsList () {
      var {
        data
      } = await this.$http.get('rights/tree')
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.rightsList = data.data
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    },
    async getRoleList () {
      var {
        data
      } = await this.$http.get('roles')
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.roleList = data.data
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    },
    addRole () {
      this.isEdited = false
      this.isDialog = true
    },
    async editRole (id) {
      var {
        data
      } = await this.$http.get(`roles/${id}`)
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.roles.roleId = data.data.roleId
        this.roles.roleName = data.data.roleName
        this.roles.roleDesc = data.data.roleDesc
        this.isEdited = true
        this.isDialog = true
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    },
    mapRole () {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if (!this.isEdited) {
            var {
              data: data1
            } = await this.$http.post('roles', this.roles)
            if (data1.meta.status === 201) {
              this.$message({
                type: 'success',
                showClose: true,
                message: data1.meta.msg
              })
              this.isDialog = false
              this.getRoleList()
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
            } = await this.$http.put(`roles/${this.roles.roleId}`, {
              roleName: this.roles.roleName,
              roleDesc: this.roles.roleDesc
            })
            if (data2.meta.status === 200) {
              this.$message({
                type: 'success',
                showClose: true,
                message: data2.meta.msg
              })
              this.isDialog = false
              this.getRoleList()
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
    delRole (id) {
      this.$msgbox({
        message: '此操作将永久删除该角色,是否继续?',
        title: '删除角色',
        type: 'warning',
        center: true,
        showCancelButton: true
      }).then(async () => {
        var {
          data
        } = await this.$http.delete(`roles/${id}`)
        if (data.meta.status === 200) {
          this.$message({
            type: 'success',
            showClose: true,
            message: data.meta.msg
          })
          this.getRoleList()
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
      delete this.roles.roleId
      this.roles.roleName = ''
      this.roles.roleDesc = ''
    },
    getCheckedKeys (role, arr) {
      if (!role.children) {
        return arr.push(role.id)
      }
      role.children.forEach((item) => {
        this.getCheckedKeys(item, arr)
      })
    },
    setRights (role) {
      this.ids = role.id
      this.getCheckedKeys(role, this.checkedKeys)
      this.isDrawer = true
    },
    async mapRights () {
      var rids = this.$refs.tree.getCheckedKeys().join(',') + ',' + this.$refs.tree.getHalfCheckedKeys().join(',')
      var {
        data
      } = await this.$http.post(`roles/${this.ids}/rights`, {
        rids
      })
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.isDrawer = false
        this.getRoleList()
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    },
    delRights (role, id1) {
      this.$msgbox({
        message: '此操作将永久取消该权限,是否继续?',
        title: '取消权限',
        type: 'warning',
        center: true,
        showCancelButton: true
      }).then(async () => {
        var {
          data
        } = await this.$http.delete(`roles/${role.id}/rights/${id1}`)
        if (data.meta.status === 200) {
          this.$message({
            type: 'success',
            showClose: true,
            message: data.meta.msg
          })
          role.children = data.data
        } else {
          this.$message({
            type: 'error',
            showClose: true,
            message: data.meta.msg
          })
        }
      }).catch((err) => err)
    },
    offDrawer () {
      this.checkedKeys = []
    }
  },
  created () {
    this.getRightsList()
    this.getRoleList()
  }
}
</script>

<style lang="less" scoped>
  #roles {
    position: relative;
    width: 100%;

    .el-card {
      margin-top: 20px;

      .el-row {
        border-top: 1px solid #DCDFE6;
        border-bottom: 1px solid #DCDFE6;
        padding: 5px 0;

        .el-tag {
          margin: 5px 10px 5px 0;
        }
      }

      .el-rt-1 {
        padding: 0;

        .el-rt-2 {
          margin-top: 11px;
          margin-bottom: 11px;
        }
      }
    }

    .el-drawer {
      position: relative;

      .el-tree {
        overflow: auto;
        height: 81vh;
        padding: 0 20px;
      }

      .footer {
        position: absolute;
        z-index: 10;
        left: 0;
        bottom: 0;
        width: 100%;
        text-align: right;
        background: #ffffff;
        padding: 10px 20px 20px;
      }
    }
  }

  [v-cloak] {
    display: none;
  }
</style>
