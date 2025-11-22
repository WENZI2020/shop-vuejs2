<template>
  <div id="reports" ref="box">
    <el-backtop></el-backtop>
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{name:'welcome'}" replace>首页</el-breadcrumb-item>
      <el-breadcrumb-item>数据统计</el-breadcrumb-item>
      <el-breadcrumb-item>数据报表</el-breadcrumb-item>
    </el-breadcrumb>
    <el-row type="flex" :gutter="20">
      <el-col v-for="item in reports" :key="item.id" :span="6">
        <el-card shadow="hover">
          <div slot="header">
            <span v-text="item.zh"></span>
            <span v-text="item.en" style="float:right"></span>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-card shadow="hover">
      <div class="echarts" ref="echarts"></div>
    </el-card>
  </div>
</template>

<script>
import eRDMaker from 'element-resize-detector'
import _ from 'lodash'
export default {
  data: () => ({
    data: [],
    init: null,
    options: {
      title: {
        text: '▎ 用户来源',
        textStyle: {
          color: '#303133'
        }
      },
      grid: {
        bottom: '3%',
        left: '3%',
        right: '4%',
        containLabel: true
      },
      tooltip: {
        trigger: 'axis'
      }
    },
    reports: [{
      id: 0,
      zh: '用户管理',
      en: 'Users'
    }, {
      id: 1,
      zh: '权限管理',
      en: 'Rights'
    }, {
      id: 2,
      zh: '商品管理',
      en: 'Goods'
    }, {
      id: 3,
      zh: '订单管理',
      en: 'Orders'
    }]
  }),
  methods: {
    async getReportList () {
      this.init = this.$echarts.init(this.$refs.echarts)
      this.init.showLoading()
      var {
        data
      } = await this.$http.get('reports/type/1')
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.data = data.data
        this.setOECharts()
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    },
    setOECharts () {
      this.init.hideLoading()
      this.init.setOption(_.merge(this.data, this.options))
    }
  },
  mounted () {
    this.getReportList()
    eRDMaker().listenTo(this.$refs.box, (el) => {
      this.init.resize()
    })
    window.addEventListener('resize', () => {
      this.init.resize()
    })
  },
  destroyed () {
    window.removeEventListener('resize', () => {
      this.init.resize()
    })
  }
}
</script>

<style lang="less" scoped>
  #reports {
    position: relative;
    width: 100%;

    .el-card {
      margin-top: 20px;

      .echarts {
        height: 400px;
      }
    }
  }
</style>
