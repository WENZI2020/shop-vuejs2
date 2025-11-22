<template>
  <div class="trend-bg">
    <div class="title" v-cloak>
      <div @click="flag">▎ {{title}}<i class="iconfont" :class="iconarrow" @click.stop></i></div>
      <div @click="selecting(v.key)" v-for="v, i in selected" :key="i" v-show="show">{{v.text}}</div>
    </div>
    <i class="iconfont" :class="iconalt" @click="scale"></i>
    <div id="trend" ref="echarts"></div>
  </div>
</template>

<script>
export default {
  data: () => ({
    data: [],
    init: null,
    show: false,
    key: 'map',
    iconarrow: 'icon-arrow-down',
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
    flag () {
      if (this.show) {
        this.iconarrow = 'icon-arrow-down'
        this.show = false
      } else {
        this.iconarrow = 'icon-arrow-up'
        this.show = true
      }
    },
    selecting (key) {
      this.key = key
      this.setOECharts()
      this.iconarrow = 'icon-arrow-down'
      this.show = false
    },
    initECharts () {
      this.init = this.$echarts.init(this.$refs.echarts)
      this.init.showLoading()
      this.getData()
    },
    async getData () {
      var { data } = await this.$http.create({
        baseURL: ''
      }).get('json/trend.json')
      this.data = data
      this.setOECharts()
    },
    setOECharts () {
      this.init.hideLoading()
      this.init.setOption({
        title: {
          text: '',
          left: 20,
          top: 20,
          textStyle: {
            color: '#303133'
          }
        },
        legend: {
          data: this.data[this.key].data.map((v, i, arr) => {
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
          top: '15%',
          left: 20,
          icon: 'circle',
          textStyle: {
            color: '#303133'
          }
        },
        tooltip: {
          trigger: 'axis'
        },
        grid: {
          top: '35%',
          left: '3%',
          right: '4%',
          bottom: '1%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: this.data.common.month,
          boundaryGap: false
        },
        yAxis: {
          type: 'value',
          name: '单位：万'
        },
        series: this.data[this.key].data.map((v, i, arr) => {
          return {
            name: v.name,
            data: v.data,
            type: 'line',
            stack: this.key,
            smooth: true,
            symbolSize: 0,
            itemStyle: {
              color: [
                '#0ba82c',
                '#2c6eff',
                '#16f2d9',
                '#fe211e',
                '#fa6900'][i]
            },
            areaStyle: {
              color: new this.$echarts.graphic.LinearGradient(0, 0, 0, 1, [{
                offset: 0,
                color: [
                  'rgba(11, 168, 44, 0.5)',
                  'rgba(44, 110, 255, 0.5)',
                  'rgba(22, 242, 217, 0.5)',
                  'rgba(254, 33, 30, 0.5)',
                  'rgba(250, 105, 0, 0.5)'][i]
              }, {
                offset: 1,
                color: [
                  'rgba(11, 168, 44, 0)',
                  'rgba(44, 110, 255, 0)',
                  'rgba(22, 242, 217, 0)',
                  'rgba(254, 33, 30, 0)',
                  'rgba(250, 105, 0, 0)'][i]
              }])
            }
          }
        })
      })
    }
  },
  computed: {
    title () {
      var a = ''
      if (this.data.type) {
        this.data.type.forEach((v, i, arr) => {
          if (v.key === this.key) {
            a = v.text
          }
        })
        return a
      } else {
        return ''
      }
    },
    selected () {
      if (this.data.type) {
        return this.data.type.filter((v, i, arr) => {
          return v.key !== this.key
        })
      } else {
        return []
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
  [v-cloak] {
    display: none;
  }
  .trend-bg {
    position: relative;
    .title {
      position: absolute;
      z-index: 10;
      left: 25px;
      top: 24px;
      div {
        font-weight: 550;
        color: #303133;
        font-size: 18px;
        margin-bottom: 10px;
        cursor: pointer;
        .icon-arrow-down, .icon-arrow-up {
          padding-left: 10px;
          font-weight: 700;
        }
      }
    }
    .icon-compress-alt, .icon-expand-alt {
      top: 24px;
      right: 25px;
      font-size: 18px;
      position: absolute;
      z-index: 10;
      cursor: pointer;
      font-weight: 550;
      color: #303133;
    }
    #trend {
      height: 53vh;
      margin: 2.5vh 0;
    }
  }
</style>
