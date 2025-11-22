<template>
  <div class="stock-bg">
    <i class="iconfont" :class="iconalt" @click="scale"></i>
    <div id="stock" ref="echarts"></div>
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
      }).get('json/stock.json')
      this.data = data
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
      }, 1100)
    },
    setOECharts () {
      this.init.hideLoading()
      var show = this.data.slice((this.now - 1) * this.per, this.now * this.per)
      this.init.setOption({
        title: {
          text: '▎ 库存销售量',
          left: 20,
          top: 20,
          textStyle: {
            color: '#303133'
          }
        },
        series: show.map((v, i, arr) => {
          return {
            type: 'pie',
            label: {
              show: true,
              position: 'center',
              textStyle: {
                fontSize: 14
              },
              color: [
                '#4FF778',
                '#E5DD45',
                '#E8821C',
                '#5052EE',
                '#23E5E5'][i]
            },
            labelLine: {
              show: false
            },
            hoverAnimation: false,
            data: [{
              value: v.stock,
              name: v.name + '\n\n' + v.stock,
              itemStyle: {
                color: new this.$echarts.graphic.LinearGradient(0, 1, 0, 0, [{
                  offset: 0,
                  color: [
                    '#4FF778',
                    '#E5DD45',
                    '#E8821C',
                    '#5052EE',
                    '#23E5E5'][i]
                }, {
                  offset: 1,
                  color: [
                    '#0BA82C',
                    '#E8B11C',
                    '#E55445',
                    '#AB6EE5',
                    '#2E72BF'][i]
                }])
              }
            }, {
              value: v.sales,
              name: v.name + '\n\n' + v.stock,
              itemStyle: {
                color: '#333843'
              }
            }],
            radius: ['31%', '28%'],
            center: [
              ['18%', '40%'],
              ['50%', '40%'],
              ['82%', '40%'],
              ['34%', '75%'],
              ['66%', '75%']][i]
          }
        })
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
  .stock-bg {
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
    #stock {
      height: 38vh;
      margin: 2.5vh 0;
    }
  }
</style>
