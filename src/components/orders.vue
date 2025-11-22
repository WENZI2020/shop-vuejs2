<template>
  <div id="orders">
    <el-backtop></el-backtop>
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{name:'welcome'}" replace>首页</el-breadcrumb-item>
      <el-breadcrumb-item>订单管理</el-breadcrumb-item>
      <el-breadcrumb-item>订单列表</el-breadcrumb-item>
    </el-breadcrumb>
    <el-card shadow="hover">
      <div slot="header">
        <el-input placeholder="请输入内容" v-model.trim="queryInfo.query" clearable @clear="getOrderList">
          <el-button slot="append" icon="el-icon-search" @click="getOrderList"></el-button>
        </el-input>
      </div>
      <el-table :data="orderList" stripe border>
        <el-table-column type="index" align="center"></el-table-column>
        <el-table-column prop="order_number" label="订单编号" sortable></el-table-column>
        <el-table-column prop="order_price" label="订单价格" sortable></el-table-column>
        <el-table-column label="是否付款" align="center">
          <template slot-scope="scope">
            <el-tag hit type="danger" size="medium" v-show="scope.row.pay_status=='0'">未付款</el-tag>
            <el-tag hit type="success" size="medium" v-show="scope.row.pay_status=='1'">已付款</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="是否发货" align="center">
          <template slot-scope="scope">
            <el-tag hit type="danger" size="medium" v-show="scope.row.is_send=='否'">未发货</el-tag>
            <el-tag hit type="success" size="medium" v-show="scope.row.is_send=='是'">已发货</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="下单时间" sortable>
          <template
            slot-scope="scope">{{$datetime(scope.row.create_time*1000).format('YYYY-MM-DD HH:mm:ss')}}</template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="135px" align="center">
          <template slot-scope="scope">
            <el-button type="primary" size="mini" icon="el-icon-edit" @click="editAddrs(scope.row.consignee_addr)">
            </el-button>
            <el-button type="info" size="mini" icon="el-icon-location-information"
              @click="getProgInfo(scope.row.order_number)"></el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination layout="jumper,prev,pager,next,->,sizes,total" :current-page="queryInfo.pagenum"
        :page-size="queryInfo.pagesize" :page-sizes="[1,3,5,10]" :pager-count="19" :total="total" background
        @current-change="currentChange" @size-change="sizeChange"></el-pagination>
    </el-card>
    <el-dialog title="编辑地址" destroy-on-close :visible.sync="isDialog" @close="offDialog">
      <el-form :model="addrs" :rules="rules" ref="form" label-width="auto" status-icon>
        <el-form-item label="省市县区" prop="address1">
          <el-cascader :options="cityOptions" v-model.trim="addrs.address1" filterable clearable
            :props="{expandTrigger:'hover'}"></el-cascader>
        </el-form-item>
        <el-form-item label="详细地址" prop="address2">
          <el-input placeholder="请输入详细地址" v-model.trim="addrs.address2" clearable></el-input>
        </el-form-item>
      </el-form>
      <template slot="footer">
        <el-button @click="isDialog=false">取消</el-button>
        <el-button type="primary" @click="mapAddrs">确定</el-button>
      </template>
    </el-dialog>
    <el-dialog title="物流进度" destroy-on-close :visible.sync="isDialog1" @close="offDialog1">
      <el-timeline>
        <el-timeline-item v-for="v,i in progInfo" :key="i" :timestamp="v.time" v-cloak>{{v.context}}</el-timeline-item>
      </el-timeline>
    </el-dialog>
  </div>
</template>

<script>
import cityData from '@/utils/city_data2017.js'
export default {
  data: () => ({
    isDialog: false,
    isDialog1: false,
    queryInfo: {
      query: '',
      pagenum: 1,
      pagesize: 10
    },
    total: 0,
    orderList: [],
    progInfo: [],
    addrs: {
      address1: [],
      address2: ''
    },
    rules: {
      address1: [{
        required: true,
        message: '省市县区是必填项。'
      }],
      address2: [{
        required: true,
        message: '详细地址是必填项。'
      }]
    },
    cityOptions: cityData
  }),
  methods: {
    async getOrderList () {
      var {
        data
      } = await this.$http.get('orders', {
        params: this.queryInfo
      })
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.total = data.data.total
        this.orderList = data.data.goods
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
      this.getOrderList()
    },
    sizeChange (val) {
      this.queryInfo.pagesize = val
      this.getOrderList()
    },
    editAddrs (con) {
      this.addrs.address1 = []
      this.addrs.address2 = con
      this.isDialog = true
    },
    mapAddrs () {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          this.isDialog = false
          this.getOrderList()
        } else {
          this.$message({
            type: 'error',
            showClose: true,
            message: '格式填写错误'
          })
        }
      })
    },
    offDialog () {
      this.addrs.address1 = []
      this.addrs.address2 = ''
    },
    async getProgInfo (id) {
      var {
        data
      } = await this.$http.get(`kuaidi/${id}`)
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.message
        })
        this.progInfo = data.data
        this.isDialog1 = true
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.message
        })
      }
    },
    offDialog1 () {
      this.progInfo = []
    }
  },
  created () {
    this.getOrderList()
  }
}
</script>

<style lang="less" scoped>
  #orders {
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

  [v-cloak] {
    display: none;
  }
</style>
