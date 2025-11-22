<template>
  <div id="categories">
    <el-backtop></el-backtop>
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{name:'welcome'}" replace>首页</el-breadcrumb-item>
      <el-breadcrumb-item>商品管理</el-breadcrumb-item>
      <el-breadcrumb-item>商品分类</el-breadcrumb-item>
    </el-breadcrumb>
    <el-card shadow="hover">
      <div slot="header">
        <el-button type="primary" @click="addCate">添加分类</el-button>
      </div>
      <zk-table :data="cateList" :columns="columns" :expand-type="false" :selection-type="false" show-index stripe
        border>
        <template slot="deleted" slot-scope="scope">
          <i class="el-icon-error" style="color:#F56C6C" v-if="scope.row.cat_deleted"></i>
          <i class="el-icon-success" style="color:#67C23A" v-else></i>
        </template>
        <template slot="level" slot-scope="scope">
          <el-tag hit size="medium" v-show="scope.row.cat_level==0">一级类目</el-tag>
          <el-tag hit type="warning" size="medium" v-show="scope.row.cat_level==1">二级类目</el-tag>
          <el-tag hit type="danger" size="medium" v-show="scope.row.cat_level==2">三级类目</el-tag>
        </template>
        <template slot="options" slot-scope="scope">
          <el-button type="primary" size="mini" icon="el-icon-edit" @click="editCate(scope.row.cat_id)">编辑</el-button>
          <el-button type="danger" size="mini" icon="el-icon-delete" @click="delCate(scope.row.cat_id)">删除</el-button>
        </template>
      </zk-table>
      <el-pagination layout="jumper,prev,pager,next,->,sizes,total" :current-page="queryInfo.pagenum"
        :page-size="queryInfo.pagesize" :page-sizes="[1,3,5,10]" :pager-count="19" :total="total" background
        @current-change="currentChange" @size-change="sizeChange"></el-pagination>
    </el-card>
    <el-dialog :title="isEdited?'编辑分类':'添加分类'" destroy-on-close :visible.sync="isDialog" @close="offDialog">
      <el-form :model="cates" :rules="rules" ref="form" label-width="auto" status-icon>
        <el-form-item label="分类名称" prop="cat_name">
          <el-input placeholder="请输入分类名称" v-model.trim="cates.cat_name" clearable></el-input>
        </el-form-item>
        <el-form-item label="父级分类">
          <el-cascader :options="cateiList" v-model.trim="checkedKeys" filterable clearable :disabled="isEdited"
            :props="{label:'cat_name',value:'cat_id',children:'children',expandTrigger:'hover',checkStrictly:true}">
          </el-cascader>
        </el-form-item>
      </el-form>
      <template slot="footer">
        <el-button @click="isDialog=false">取消</el-button>
        <el-button type="primary" @click="mapCate">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data: () => ({
    isDialog: false,
    isEdited: false,
    queryInfo: {
      type: 3,
      pagenum: 1,
      pagesize: 10
    },
    total: 0,
    cateList: [],
    cateiList: [],
    checkedKeys: [],
    cates: {
      cat_name: '',
      cat_level: 0,
      cat_pid: 0
    },
    columns: [{
      label: '分类名称',
      prop: 'cat_name'
    }, {
      label: '是否有效',
      headerAlign: 'center',
      align: 'center',
      type: 'template',
      template: 'deleted'
    }, {
      label: '排序',
      headerAlign: 'center',
      align: 'center',
      type: 'template',
      template: 'level'
    }, {
      label: '操作',
      headerAlign: 'center',
      align: 'center',
      type: 'template',
      template: 'options',
      width: '195px'
    }],
    rules: {
      cat_name: [{
        required: true,
        message: '分类名称是必填项。'
      }]
    }
  }),
  methods: {
    async getCateList () {
      var {
        data
      } = await this.$http.get('categories', {
        params: this.queryInfo
      })
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.total = data.data.total
        this.cateList = data.data.result
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    },
    async getCateiList () {
      var {
        data
      } = await this.$http.get('categories', {
        params: {
          type: 2
        }
      })
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.cateiList = data.data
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
      this.getCateList()
    },
    sizeChange (val) {
      this.queryInfo.pagesize = val
      this.getCateList()
    },
    addCate () {
      this.isEdited = false
      this.isDialog = true
    },
    async editCate (id) {
      var {
        data
      } = await this.$http.get(`categories/${id}`)
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.cates.cat_id = data.data.cat_id
        this.cates.cat_name = data.data.cat_name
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
    mapCate () {
      this.cates.cat_level = this.checkedKeys.length
      if (this.checkedKeys[this.checkedKeys.length - 1]) {
        this.cates.cat_pid = this.checkedKeys[this.checkedKeys.length - 1]
      } else {
        this.cates.cat_pid = 0
      }
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if (!this.isEdited) {
            var {
              data: data1
            } = await this.$http.post('categories', this.cates)
            if (data1.meta.status === 201) {
              this.$message({
                type: 'success',
                showClose: true,
                message: data1.meta.msg
              })
              this.isDialog = false
              this.getCateList()
              this.getCateiList()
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
            } = await this.$http.put(`categories/${this.cates.cat_id}`, {
              cat_name: this.cates.cat_name
            })
            if (data2.meta.status === 200) {
              this.$message({
                type: 'success',
                showClose: true,
                message: data2.meta.msg
              })
              this.isDialog = false
              this.getCateList()
              this.getCateiList()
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
    delCate (id) {
      this.$msgbox({
        message: '此操作将永久删除该分类,是否继续?',
        title: '删除分类',
        type: 'warning',
        center: true,
        showCancelButton: true
      }).then(async () => {
        var {
          data
        } = await this.$http.delete(`categories/${id}`)
        if (data.meta.status === 200) {
          this.$message({
            type: 'success',
            showClose: true,
            message: data.meta.msg
          })
          this.getCateList()
          this.getCateiList()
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
      delete this.cates.cat_id
      this.checkedKeys = []
      this.cates.cat_name = ''
      this.cates.cat_level = 0
      this.cates.cat_pid = 0
    }
  },
  created () {
    this.getCateList()
    this.getCateiList()
  }
}
</script>

<style lang="less" scoped>
  #categories {
    position: relative;
    width: 100%;

    .el-card {
      margin-top: 20px;
    }

    .el-pagination {
      padding-top: 20px;
    }
  }
</style>
