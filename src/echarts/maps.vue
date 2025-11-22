<template>
  <div class="maps-bg">
    <i class="iconfont" :class="iconalt" @click="scale"></i>
    <div id="maps" ref="echarts" @dblclick="revertMap"></div>
  </div>
</template>

<script>
import { getProvinceMapInfo } from '@/utils/map_utils.js'
export default {
  data: () => ({
    dataMap: [],
    dataScatter: [],
    init: null,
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
    revertMap () {
      this.init.setOption({
        geo: {
          map: 'china'
        }
      })
    },
    initECharts () {
      this.init = this.$echarts.init(this.$refs.echarts)
      this.init.showLoading()
      this.init.on('click', async (geo) => {
        if (getProvinceMapInfo(geo.name).key) {
          var { data } = await this.$http.create({
            baseURL: ''
          }).get(getProvinceMapInfo(geo.name).path)
          this.$echarts.registerMap(getProvinceMapInfo(geo.name).key, data)
          this.init.setOption({
            geo: {
              map: getProvinceMapInfo(geo.name).key
            }
          })
        }
      })
      this.getData()
    },
    async getData () {
      var { data: data1 } = await this.$http.create({
        baseURL: ''
      }).get('json/map/china.json')
      this.dataMap = data1
      var { data: data2 } = await this.$http.create({
        baseURL: ''
      }).get('json/map.json')
      this.dataScatter = data2
      this.setOECharts()
    },
    setOECharts () {
      this.init.hideLoading()
      this.$echarts.registerMap('china', this.dataMap)
      this.init.setOption({
        geo: {
          type: 'map',
          map: 'china',
          label: {
            show: true
          },
          itemStyle: {
            areaColor: '#2E72BF',
            borderColor: '#333333'
          }
        },
        title: {
          text: '▎ 用户分布与销量排行',
          left: 20,
          top: 20,
          textStyle: {
            color: '#303133'
          }
        },
        legend: {
          data: this.dataScatter.map((v, i, arr) => {
            return {
              name: v.name,
              itemStyle: {
                color: [
                  '#f49f42',
                  '#eedd78',
                  '#16f2d9'][i]
              }
            }
          }),
          orient: 'vertical',
          left: '5%',
          bottom: '5%',
          textStyle: {
            color: '#303133'
          }
        },
        series: this.dataScatter.map((v, i, arr) => {
          return {
            coordinateSystem: 'geo',
            type: 'effectScatter',
            name: v.name,
            data: v.children,
            rippleEffect: {
              scale: 5,
              brushType: 'stroke'
            },
            itemStyle: {
              color: [
                '#f49f42',
                '#eedd78',
                '#16f2d9'][i]
            }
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
    window.removeEventListener('resize', () => {
      this.init.resize()
    })
  }
}
</script>

<style lang="less" scoped>
  .maps-bg {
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
    #maps {
      height: 56vh;
      margin: 2.5vh 0;
    }
  }
</style>
