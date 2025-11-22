<template>
  <div class="rank-bg">
    <i class="iconfont" :class="iconalt" @click="scale"></i>
    <div id="rank" ref="echarts"></div>
  </div>
</template>

<script>
export default {
  data: () => ({
    data: [],
    init: null,
    interval: null,
    start: 0,
    end: 9,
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
      }).get('json/rank.json')
      this.data = data.sort((a, b) => {
        return a.value - b.value
      }).reverse()
      this.sum = this.data.length
      this.setIntervals()
    },
    setIntervals () {
      global.clearInterval(this.interval)
      this.interval = global.setInterval(() => {
        this.start++
        this.end++
        if (this.end > this.sum - 1) {
          this.start = 0
          this.end = 9
        }
        this.setOECharts()
      }, 500)
    },
    setOECharts () {
      this.init.hideLoading()
      this.init.setOption({
        title: {
          text: '▎ 地区销售排行',
          left: 20,
          top: 20,
          textStyle: {
            color: '#303133'
          }
        },
        grid: {
          top: '40%',
          bottom: '5%',
          left: '5%',
          right: '5%',
          containLabel: true
        },
        tooltip: {
          trigger: 'item'
        },
        dataZoom: {
          show: false,
          startValue: this.start,
          endValue: this.end
        },
        xAxis: {
          type: 'category',
          data: this.data.map((v, i, arr) => {
            return v.name
          })
        },
        yAxis: {
          type: 'value',
          name: '销售金额（万）'
        },
        series: [{
          type: 'bar',
          data: this.data.map((v, i, arr) => {
            return v.value
          }),
          itemStyle: {
            barBorderRadius: [33, 33, 0, 0],
            color: (v) => {
              var colorArr = []
              if (v.value >= 300) {
                colorArr = ['#0BA82C', '#4FF778']
              } else if (v.value >= 200) {
                colorArr = ['#2E72BF', '#23E5E5']
              } else {
                colorArr = ['#5052EE', '#AB6EE5']
              }
              return new this.$echarts.graphic.LinearGradient(0, 1, 0, 0, [{
                offset: 0,
                color: colorArr[0]
              }, {
                offset: 1,
                color: colorArr[1]
              }])
            }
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
  .rank-bg {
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
    #rank {
      height: 28vh;
      margin: 2.5vh 0;
    }
  }
</style>
