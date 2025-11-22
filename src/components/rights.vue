<template>
  <div id="rights">
    <el-backtop></el-backtop>
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{name:'welcome'}" replace>首页</el-breadcrumb-item>
      <el-breadcrumb-item>权限管理</el-breadcrumb-item>
      <el-breadcrumb-item>权限列表</el-breadcrumb-item>
    </el-breadcrumb>
    <el-card shadow="hover">
      <el-table :data="rightsList" stripe border row-key="id" :tree-props="{children:'children'}">
        <el-table-column type="index" align="center"></el-table-column>
        <el-table-column prop="authName" label="权限名称" sortable></el-table-column>
        <el-table-column prop="path" label="路径" sortable></el-table-column>
        <el-table-column label="权限等级" align="center">
          <template slot-scope="scope">
            <el-tag hit size="medium" v-show="scope.row.pid.toString().length==1">一级权限</el-tag>
            <el-tag hit type="warning" size="medium" v-show="scope.row.pid.toString().length==3">二级权限</el-tag>
            <el-tag hit type="danger" size="medium" v-show="scope.row.pid.toString().length==7">三级权限</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
export default {
  data: () => ({
    rightsList: []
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
    }
  },
  created () {
    this.getRightsList()
  }
}
</script>

<style lang="less" scoped>
  #rights {
    position: relative;
    width: 100%;

    .el-card {
      margin-top: 20px;
    }
  }
</style>
