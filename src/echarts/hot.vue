<template>
  <div class="hot-bg">
    <span class="title">{{title}}</span>
    <i class="iconfont icon-arrow-down" @click="flag('l')"></i>
    <i class="iconfont icon-arrow-up" @click="flag('f')"></i>
    <i class="iconfont" :class="iconalt" @click="scale"></i>
    <div id="hot" ref="echarts"></div>
  </div>
</template>

<script>
export default {
  data: () => ({
    data: [],
    init: null,
    now: 0,
    sum: 0,
    iconalt: 'icon-expand-alt'
  }),
  methods: {
    scale () {
      if (this.iconalt === 'icon-compress-alt') {
        this.iconalt = 'icon-expand-alt'
      } else {
        this.iconalt = 'icon-compress-alt'
      }
    },
    flag (a) {
      if (a === 'l') {
        this.now--
        if (this.now < 0) {
          this.now = this.sum - 1
        }
      } else if (a === 'f') {
        this.now++
        if (this.now > this.sum - 1) {
          this.now = 0
        }
      }
      this.setOECharts()
    },
    initECharts () {
      this.init = this.$echarts.init(this.$refs.echarts)
      this.init.showLoading()
      this.getData()
    },
    async getData () {
      var { data } = await this.$http.create({
        baseURL: ''
      }).get('json/hotproduct.json')
      this.data = data
      this.sum = this.data.length
      this.setOECharts()
    },
    setOECharts () {
      this.init.hideLoading()
      this.init.setOption({
        title: {
          text: '▎ 热销商品销售金额占比统计',
          top: 20,
          left: 20,
          textStyle: {
            color: '#303133'
          }
        },
        legend: {
          data: this.data[this.now].children.map((v, i, arr) => {
            return {
              name: v.name,
              itemStyle: {
                color: [
                  '#0ba82c',
                  '#2c6eff',
                  '#16f2d9',
                  '#fe211e',
                  '#fa6900'][i]
              }
            }
          }),
          top: '5%',
          icon: 'circle',
          textStyle: {
            color: '#303133'
          }
        },
        tooltip: {
          trigger: 'item',
          formatter: (params) => {
            var sum = ''
            params.data.children.forEach((v, i, arr) => {
              sum += `${v.name} ${parseInt(v.value / params.value * 100)}%<br/>`
            })
            return sum
          }
        },
        series: [{
          type: 'pie',
          data: this.data[this.now].children.map((v, i, arr) => {
            return {
              name: v.name,
              value: v.value,
              children: v.children,
              itemStyle: {
                color: [
                  '#0ba82c',
                  '#2c6eff',
                  '#16f2d9',
                  '#fe211e',
                  '#fa6900'][i]
              },
              emphasis: {
                label: {
                  show: true,
                  color: [
                    '#0ba82c',
                    '#2c6eff',
                    '#16f2d9',
                    '#fe211e',
                    '#fa6900'][i]
                },
                labelLine: {
                  show: true,
                  smooth: true,
                  lineStyle: {
                    color: '#303133'
                  }
                }
              }
            }
          }),
          label: {
            show: false
          },
          labelLine: {
            show: false
          }
        }]
      })
    }
  },
  computed: {
    title () {
      if (this.data[this.now]) {
        return this.data[this.now].name
      } else {
        return ''
      }
    }
  },
  mounted () {
    this.initECharts()
    this.$emit('resize', this.init)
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
  .hot-bg {
    position: relative;
    .title {
      position: absolute;
      z-index: 10;
      left: 80%;
      bottom: 20px;
      font-size: 18px;
      font-weight: 550;
      color: #303133;
    }
    .iconfont {
      position: absolute;
      z-index: 10;
      cursor: pointer;
      font-size: 35px;
      font-weight: 550;
      color: #303133;
    }
    .icon-arrow-up {
      top: 50%;
      right: 10%;
    }
    .icon-arrow-down {
      top: 50%;
      left: 10%;
    }
    .icon-compress-alt, .icon-expand-alt {
      top: 24px;
      right: 25px;
      font-size: 18px;
    }
    #hot {
      height: 46vh;
      margin: 2.5vh 0;
    }
  }
</style>
