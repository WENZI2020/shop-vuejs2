<template>
  <div id="welcome" ref="box">
    <div class="content">
      <div class="left">
        <trend @resize="size1" />
        <seller @resize="size2" />
      </div>
      <div class="middle">
        <maps @resize="size3" />
        <rank @resize="size4" />
      </div>
      <div class="right">
        <hot @resize="size5" />
        <stock @resize="size6" />
      </div>
    </div>
  </div>
</template>

<script>
import eRDMaker from 'element-resize-detector'
import seller from '@/echarts/seller.vue'
import trend from '@/echarts/trend.vue'
import maps from '@/echarts/maps.vue'
import rank from '@/echarts/rank.vue'
import hot from '@/echarts/hot.vue'
import stock from '@/echarts/stock.vue'
export default {
  data: () => ({
    init1: null,
    init2: null,
    init3: null,
    init4: null,
    init5: null,
    init6: null
  }),
  methods: {
    size1 (init) {
      this.init1 = init
    },
    size2 (init) {
      this.init2 = init
    },
    size3 (init) {
      this.init3 = init
    },
    size4 (init) {
      this.init4 = init
    },
    size5 (init) {
      this.init5 = init
    },
    size6 (init) {
      this.init6 = init
    }
  },
  components: {
    seller,
    trend,
    maps,
    rank,
    hot,
    stock
  },
  mounted () {
    eRDMaker().listenTo(this.$refs.box, (el) => {
      this.init1.resize()
      this.init2.resize()
      this.init3.resize()
      this.init4.resize()
      this.init5.resize()
      this.init6.resize()
    })
  }
}
</script>

<style lang="less" scoped>
  .el-menu{
    padding: 0;
  }
  #welcome {
    color: #ffffff;
    background: #eaedf1;

    .header {
      position: relative;
      font-size: 20px;
      height: 9vh;
      line-height: 9vh;
      text-align: center;
    }

    .content {
      padding: 0 0.3%;
      .left, .right {
        vertical-align: top;
        display: inline-block;
        width: 28%;
        margin: 0 0.5%;
      }
      .middle {
        vertical-align: top;
        display: inline-block;
        width: 41%;
        margin: 0 0.5%;
      }
    }
  }
</style>
