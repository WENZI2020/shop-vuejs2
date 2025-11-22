<template>
  <div id="params">
    <el-backtop></el-backtop>
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{name:'welcome'}" replace>首页</el-breadcrumb-item>
      <el-breadcrumb-item>商品管理</el-breadcrumb-item>
      <el-breadcrumb-item>分类参数</el-breadcrumb-item>
    </el-breadcrumb>
    <el-card shadow="hover">
      <div slot="header">
        <el-alert title="注意:只允许为第三级分类设置相关参数和属性" :closable="false" type="warning" show-icon center></el-alert>
        <span>选择商品分类 : </span>
        <el-cascader :options="cateList" v-model.trim="checkedKeys" filterable clearable @change="cateChange"
          :props="{label:'cat_name',value:'cat_id',children:'children',expandTrigger:'hover'}"></el-cascader>
      </div>
      <el-tabs v-model="paramsToogle" stretch @tab-click="cateChange">
        <el-tab-pane name="many" label="动态参数">
          <el-button type="primary" size="mini" icon="el-icon-plus" :disabled="!checkedKeys[2]" @click="addParams">添加参数
          </el-button>
          <el-table :data="params1List" stripe border>
            <el-table-column type="expand">
              <template slot-scope="scope">
                <el-tag class="el-tags" closable effect="plain" size="medium" @close="delValues(scope.row,v)" :key="i"
                  v-cloak v-for="v,i in scope.row.attr_vals.split(/,|\s/)" v-show="v">{{v}}</el-tag>
                <el-input v-if="scope.row.attr_change" class="el-tags" ref="tags" size="mini" placeholder="请输入动态参数值"
                  clearable v-model.trim="scope.row.attr_val1" @blur="setValues(scope.row)"></el-input>
                <el-button v-else class="el-tags" icon="el-icon-plus" @click="addValues(scope.row)" size="mini">
                  添加值</el-button>
              </template>
            </el-table-column>
            <el-table-column type="index" align="center"></el-table-column>
            <el-table-column prop="attr_name" label="参数名称" sortable></el-table-column>
            <el-table-column label="操作" fixed="right" width="190px" align="center">
              <template slot-scope="scope">
                <el-button type="primary" size="mini" icon="el-icon-edit" @click="editParams(scope.row.attr_id)">
                  编辑</el-button>
                <el-button type="danger" size="mini" icon="el-icon-delete" @click="delParams(scope.row.attr_id)">
                  删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane name="only" label="静态属性">
          <el-button type="primary" size="mini" icon="el-icon-plus" :disabled="!checkedKeys[2]" @click="addParams">添加属性
          </el-button>
          <el-table :data="params2List" stripe border>
            <el-table-column type="expand">
              <template slot-scope="scope">
                <el-tag class="el-tags el-tags2" closable effect="plain" size="medium" @close="delValues(scope.row,'')"
                  v-cloak>{{scope.row.attr_vals.replace(/(,|\s).*$/, '')}}</el-tag>
                <el-input v-if="scope.row.attr_change" class="el-tags" ref="tags" size="mini" placeholder="请输入静态属性值"
                  clearable v-model.trim="scope.row.attr_val1" @blur="setValues(scope.row)"></el-input>
                <el-button v-else class="el-tags" icon="el-icon-sort" @click="addValues(scope.row)" size="mini">
                  更换值</el-button>
              </template>
            </el-table-column>
            <el-table-column type="index" align="center"></el-table-column>
            <el-table-column prop="attr_name" label="属性名称" sortable></el-table-column>
            <el-table-column label="操作" fixed="right" width="190px" align="center">
              <template slot-scope="scope">
                <el-button type="primary" size="mini" icon="el-icon-edit" @click="editParams(scope.row.attr_id)">编辑
                </el-button>
                <el-button type="danger" size="mini" icon="el-icon-delete" @click="delParams(scope.row.attr_id)">删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    <el-dialog :title="(isEdited?'编辑':'添加')+(paramsToogle=='many'?'参数':'属性')" destroy-on-close :visible.sync="isDialog"
      @close="offDialog">
      <el-form :model="params" :rules="rules" ref="form" label-width="auto" status-icon>
        <el-form-item :label="paramsToogle=='many'?'动态参数':'静态属性'" prop="attr_name">
          <el-input :placeholder="'请输入'+(paramsToogle=='many'?'动态参数':'静态属性')" v-model.trim="params.attr_name" clearable>
          </el-input>
        </el-form-item>
      </el-form>
      <template slot="footer">
        <el-button @click="isDialog=false">取消</el-button>
        <el-button type="primary" @click="mapParams">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data: () => ({
    isDialog: false,
    isEdited: false,
    params: {
      attr_name: ''
    },
    rules: {
      attr_name: [{
        required: true,
        message: '文本名称是必填项。'
      }]
    },
    cateList: [],
    checkedKeys: [],
    paramsToogle: 'many',
    params1List: [],
    params2List: []
  }),
  methods: {
    async getCateList () {
      var {
        data
      } = await this.$http.get('categories')
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.cateList = data.data
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    },
    async cateChange () {
      if (this.checkedKeys[2]) {
        var {
          data
        } = await this.$http.get(`categories/${this.checkedKeys[2]}/attributes`, {
          params: {
            sel: this.paramsToogle
          }
        })
        if (data.meta.status === 200) {
          this.$message({
            type: 'success',
            showClose: true,
            message: data.meta.msg
          })
          data.data.forEach((item) => {
            item.attr_val1 = ''
            item.attr_change = false
          })
          if (this.paramsToogle === 'many') {
            this.params1List = data.data
            this.params2List = []
          } else if (this.paramsToogle === 'only') {
            this.params2List = data.data
            this.params1List = []
          }
        } else {
          this.$message({
            type: 'error',
            showClose: true,
            message: data.meta.msg
          })
        }
      } else {
        this.params1List = []
        this.params2List = []
      }
    },
    addParams () {
      this.isEdited = false
      this.isDialog = true
    },
    async editParams (id) {
      var {
        data
      } = await this.$http.get(`categories/${this.checkedKeys[2]}/attributes/${id}`, {
        params: {
          attr_sel: this.paramsToogle
        }
      })
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.params.attr_id = data.data.attr_id
        this.params.attr_name = data.data.attr_name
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
    mapParams () {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          if (!this.isEdited) {
            var {
              data: data1
            } = await this.$http.post(`categories/${this.checkedKeys[2]}/attributes`, {
              attr_name: this.params.attr_name,
              attr_sel: this.paramsToogle
            })
            if (data1.meta.status === 201) {
              this.$message({
                type: 'success',
                showClose: true,
                message: data1.meta.msg
              })
              this.isDialog = false
              this.cateChange()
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
            } = await this.$http.put(`categories/${this.checkedKeys[2]}/attributes/${this.params.attr_id}`, {
              attr_name: this.params.attr_name,
              attr_sel: this.paramsToogle
            })
            if (data2.meta.status === 200) {
              this.$message({
                type: 'success',
                showClose: true,
                message: data2.meta.msg
              })
              this.isDialog = false
              this.cateChange()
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
    delParams (id) {
      this.$msgbox({
        message: '此操作将永久删除该' + (this.paramsToogle === 'many' ? '参数' : '属性') + ',是否继续?',
        title: '删除' + (this.paramsToogle === 'many' ? '参数' : '属性'),
        type: 'warning',
        center: true,
        showCancelButton: true
      }).then(async () => {
        var {
          data
        } = await this.$http.delete(`categories/${this.checkedKeys[2]}/attributes/${id}`)
        if (data.meta.status === 200) {
          this.$message({
            type: 'success',
            showClose: true,
            message: data.meta.msg
          })
          this.cateChange()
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
      delete this.params.attr_id
      this.params.attr_name = ''
    },
    addValues (params) {
      params.attr_change = true
      this.$nextTick(() => {
        this.$refs.tags.$refs.input.focus()
      })
    },
    setValues (params) {
      if (params.attr_val1) {
        if (this.paramsToogle === 'many') {
          params.attr_vals = params.attr_vals.split(/,|\s/).concat(params.attr_val1).join()
        } else {
          params.attr_vals = params.attr_val1
        }
        this.mapValues(params)
      }
      params.attr_val1 = ''
      params.attr_change = false
    },
    delValues (params, val) {
      if (this.paramsToogle === 'many') {
        params.attr_vals = params.attr_vals.split(/,|\s/).filter((item) => {
          return item !== val
        }).join()
      } else {
        params.attr_vals = ''
      }
      this.mapValues(params)
    },
    async mapValues (params) {
      var {
        data
      } = await this.$http.put(`categories/${this.checkedKeys[2]}/attributes/${params.attr_id}`, {
        attr_name: params.attr_name,
        attr_sel: params.attr_sel,
        attr_vals: params.attr_vals
      })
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
      }
    }
  },
  created () {
    this.getCateList()
  }
}
</script>

<style lang="less" scoped>
  #params {
    position: relative;
    width: 100%;

    .el-card {
      margin-top: 20px;

      .el-card__header>div {
        white-space: nowrap;

        .el-alert {
          margin-bottom: 18px;
        }
      }

      .el-table {
        margin-top: 15px;

        .el-tags {
          vertical-align: bottom;
          margin: 5px 10px 5px 0;
          width: auto;
        }

        .el-tags2 {
          width: 200px;
        }
      }
    }
  }

  [v-cloak] {
    display: none;
  }
</style>
