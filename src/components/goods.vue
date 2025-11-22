<template>
  <div id="goods">
    <el-backtop></el-backtop>
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{name:'welcome'}" replace>首页</el-breadcrumb-item>
      <el-breadcrumb-item>商品管理</el-breadcrumb-item>
      <el-breadcrumb-item>商品列表</el-breadcrumb-item>
    </el-breadcrumb>
    <el-card shadow="hover">
      <div slot="header">
        <el-input placeholder="请输入内容" v-model.trim="queryInfo.query" clearable @clear="getGoodsList">
          <el-button slot="append" icon="el-icon-search" @click="getGoodsList"></el-button>
        </el-input>
        <el-button type="primary" @click="$router.push({name:'goodsadd'})">添加商品</el-button>
      </div>
      <el-table :data="goodsList" stripe border>
        <el-table-column type="index" align="center"></el-table-column>
        <el-table-column prop="goods_name" label="商品名称" sortable></el-table-column>
        <el-table-column prop="goods_price" label="商品价格(￥)" width="155px" sortable></el-table-column>
        <el-table-column prop="goods_weight" label="商品重量( g)" width="155px" sortable></el-table-column>
        <el-table-column label="创建时间" width="155px" sortable>
          <template slot-scope="scope">{{$datetime(scope.row.add_time*1000).format('YYYY-MM-DD HH:mm:ss')}}</template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="135px" align="center">
          <template slot-scope="scope">
            <el-button type="primary" size="mini" icon="el-icon-edit" @click="editGoods(scope.row.goods_id)">
            </el-button>
            <el-button type="danger" size="mini" icon="el-icon-delete" @click="delGoods(scope.row.goods_id)">
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination layout="jumper,prev,pager,next,->,sizes,total" :current-page="queryInfo.pagenum"
        :page-size="queryInfo.pagesize" :page-sizes="[1,3,5,10]" :pager-count="19" :total="total" background
        @current-change="currentChange" @size-change="sizeChange"></el-pagination>
    </el-card>
    <el-dialog title="编辑商品" destroy-on-close :visible.sync="isDialog" @close="offDialog">
      <el-form :model="goods" :rules="rules" ref="form" label-width="auto" status-icon></el-form>
      <template slot="footer">
        <el-button @click="isDialog=false">取消</el-button>
        <el-button type="primary" @click="mapGoods">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data: () => ({
    isDialog: false,
    queryInfo: {
      query: '',
      pagenum: 1,
      pagesize: 10
    },
    total: 0,
    goodsList: [],
    goods: {},
    rules: {}
  }),
  methods: {
    async getGoodsList () {
      var {
        data
      } = await this.$http.get('goods', {
        params: this.queryInfo
      })
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.total = data.data.total
        this.goodsList = data.data.goods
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
      this.getGoodsList()
    },
    sizeChange (val) {
      this.queryInfo.pagesize = val
      this.getGoodsList()
    },
    async editGoods (id) {
      var {
        data
      } = await this.$http.get(`goods/${id}`)
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.isDialog = true
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    },
    mapGoods () {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          this.isDialog = false
        } else {
          this.$message({
            type: 'error',
            showClose: true,
            message: '格式填写错误'
          })
        }
      })
    },
    delGoods (id) {
      this.$msgbox({
        message: '此操作将永久删除该商品,是否继续?',
        title: '删除商品',
        type: 'warning',
        center: true,
        showCancelButton: true
      }).then(async () => {
        var {
          data
        } = await this.$http.delete(`goods/${id}`)
        if (data.meta.status === 200) {
          this.$message({
            type: 'success',
            showClose: true,
            message: data.meta.msg
          })
          this.getGoodsList()
        } else {
          this.$message({
            type: 'error',
            showClose: true,
            message: data.meta.msg
          })
        }
      }).catch((err) => err)
    },
    offDialog () {}
  },
  created () {
    this.getGoodsList()
  }
}
</script>

<style lang="less" scoped>
  #goods {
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
