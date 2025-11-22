<template>
  <div class="seller-bg">
    <i class="iconfont" :class="iconalt" @click="scale"></i>
    <div id="seller" ref="echarts"></div>
  </div>
</template>

<script>
export default {
  data: () => ({
    data: [],
    init: null,
    interval: null,
    now: 1,
    per: 5,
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
    initECharts () {
      this.init = this.$echarts.init(this.$refs.echarts)
      this.init.showLoading()
      this.init.on('mouseover', () => {
        global.clearInterval(this.interval)
      })
      this.init.on('mouseout', () => {
        this.setIntervals()
      })
      this.getData()
    },
    async getData () {
      var { data } = await this.$http.create({
        baseURL: ''
      }).get('json/seller.json')
      this.data = data.sort((a, b) => {
        return a.value - b.value
      }).reverse()
      this.sum = Math.ceil(this.data.length / this.per)
      this.setIntervals()
    },
    setIntervals () {
      global.clearInterval(this.interval)
      this.interval = global.setInterval(() => {
        this.now++
        if (this.now > this.sum) {
          this.now = 1
        }
        this.setOECharts()
      }, 1000)
    },
    setOECharts () {
      this.init.hideLoading()
      var show = this.data.slice((this.now - 1) * this.per, this.now * this.per)
      this.init.setOption({
        title: {
          text: '▎ 商家销售量统计',
          left: 20,
          top: 20,
          textStyle: {
            color: '#303133'
          }
        },
        grid: {
          top: '20%',
          left: '3%',
          right: '6%',
          bottom: '3%',
          containLabel: true
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            z: 0,
            type: 'shadow',
            shadowStyle: {
              color: '#2d3443'
            }
          }
        },
        xAxis: {
          type: 'value',
          max: this.data[0].value
        },
        yAxis: {
          type: 'category',
          data: show.map((v, i, arr) => {
            return v.name
          })
        },
        series: [{
          type: 'bar',
          data: show.map((v, i, arr) => {
            return v.value
          }),
          label: {
            show: true,
            position: 'right',
            textStyle: {
              color: '#303133'
            }
          },
          itemStyle: {
            barBorderRadius: [0, 33, 33, 0],
            color: new this.$echarts.graphic.LinearGradient(0, 0, 1, 0, [{
              offset: 0,
              color: '#5052EE'
            }, {
              offset: 1,
              color: '#AB6EE5'
            }])
          }
        }]
      })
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
    global.clearInterval(this.interval)
    window.removeEventListener('resize', () => {
      this.init.resize()
    })
  }
}
</script>

<style lang="less" scoped>
  .seller-bg {
    position: relative;
    .iconfont {
      position: absolute;
      z-index: 10;
      cursor: pointer;
      font-size: 35px;
      font-weight: 550;
      color: #303133;
    }
    .icon-compress-alt, .icon-expand-alt {
      top: 24px;
      right: 25px;
      font-size: 18px;
    }
    #seller {
      height: 31vh;
      margin: 2.5vh 0;
    }
  }
</style>
