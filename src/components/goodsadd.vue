<template>
  <div id="goodsadd">
    <el-backtop></el-backtop>
    <el-breadcrumb separator-class="el-icon-arrow-right">
      <el-breadcrumb-item :to="{name:'welcome'}" replace>首页</el-breadcrumb-item>
      <el-breadcrumb-item>商品管理</el-breadcrumb-item>
      <el-breadcrumb-item>添加商品</el-breadcrumb-item>
    </el-breadcrumb>
    <el-card shadow="hover">
      <div slot="header">
        <el-alert title="添加商品信息" :closable="false" type="info" show-icon center></el-alert>
        <el-steps :active="Number(active)" process-status="finish" finish-status="success" align-center>
          <el-step title="基本信息"></el-step>
          <el-step title="商品参数"></el-step>
          <el-step title="商品属性"></el-step>
          <el-step title="商品图片"></el-step>
          <el-step title="商品内容"></el-step>
          <el-step title="完成"></el-step>
        </el-steps>
      </div>
      <el-form :model="goods" :rules="rules" ref="form" status-icon label-position="top">
        <el-tabs v-model="active" tab-position="left" @tab-click="cateChange" :before-leave="stepChange">
          <el-tab-pane name="0" label="基本信息">
            <el-form-item label="商品名称 :" prop="goods_name">
              <el-input placeholder="请输入商品名称" v-model.trim="goods.goods_name" clearable></el-input>
            </el-form-item>
            <el-form-item label="商品价格(￥) :" prop="goods_price">
              <el-input placeholder="请输入商品价格" v-model.number.trim="goods.goods_price" clearable></el-input>
            </el-form-item>
            <el-form-item label="商品重量( g) :" prop="goods_weight">
              <el-input placeholder="请输入商品重量" v-model.number.trim="goods.goods_weight" clearable></el-input>
            </el-form-item>
            <el-form-item label="商品数量 :" prop="goods_number">
              <el-input placeholder="请输入商品数量" v-model.number.trim="goods.goods_number" clearable></el-input>
            </el-form-item>
            <el-form-item label="商品分类 :" prop="goods_cat">
              <el-cascader :options="cateList" v-model.trim="goods.goods_cat" filterable clearable
                :props="{label:'cat_name',value:'cat_id',children:'children',expandTrigger:'hover'}"></el-cascader>
            </el-form-item>
          </el-tab-pane>
          <el-tab-pane name="1" label="商品参数">
            <el-form-item :label="item.attr_name+' :'" v-for="item in params1List" :key="item.attr_id">
              <el-checkbox-group v-model="item.attr_vals">
                <el-checkbox size="mini" border :label="v" :key="i" v-for="v,i in item.attr_vals"></el-checkbox>
                <el-checkbox size="mini" border disabled v-show="!item.attr_vals.length"></el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-tab-pane>
          <el-tab-pane name="2" label="商品属性">
            <el-form-item :label="item.attr_name+' :'" v-for="item in params2List" :key="item.attr_id">
              <el-input :placeholder="'请输入'+item.attr_name" size="mini" v-model.trim="item.attr_vals" clearable>
              </el-input>
            </el-form-item>
          </el-tab-pane>
          <el-tab-pane name="3" label="商品图片">
            <el-upload :action="uploadUrl" :headers="headers" accept="image/*" :on-preview="getImgPreview"
              :on-success="addUpload" :on-remove="delUpload" drag multiple>
              <i class="el-icon-upload"></i>
              <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
              <img class="el-upload__prev" slot="tip" :src="image||empty" height="180" />
            </el-upload>
          </el-tab-pane>
          <el-tab-pane name="4" label="商品内容">
            <quill-editor :options="settings" v-model="goods.goods_introduce"></quill-editor>
          </el-tab-pane>
          <el-tab-pane name="5" label="完成">
            <el-button type="primary" @click="mapGoods">添加商品</el-button>
            <el-button @click="$router.push({name:'goods'})">取消</el-button>
          </el-tab-pane>
        </el-tabs>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import _ from 'lodash'
export default {
  data: () => {
    var goodsCats = (rule, value, callback) => {
      value.length === 3 ? callback() : callback(new Error('要求第三级分类。'))
    }
    return {
      active: '0',
      cateList: [],
      paramsToogle: 'many',
      params1List: [],
      params2List: [],
      goods: {
        goods_name: '',
        goods_price: '',
        goods_weight: '',
        goods_number: '',
        goods_cat: [],
        goods_introduce: '',
        pics: [],
        attrs: []
      },
      rules: {
        goods_name: [{
          required: true,
          message: '商品名称是必填项。'
        }],
        goods_price: [{
          required: true,
          message: '商品价格是必填项。'
        }, {
          type: 'number',
          message: '商品价格要填数字。'
        }],
        goods_weight: [{
          required: true,
          message: '商品重量是必填项。'
        }, {
          type: 'number',
          message: '商品重量要填数字。'
        }],
        goods_number: [{
          required: true,
          message: '商品数量是必填项。'
        }, {
          type: 'number',
          message: '商品数量要填数字。'
        }],
        goods_cat: [{
          required: true,
          message: '商品分类是必填项。'
        }, {
          validator: goodsCats
        }]
      },
      settings: {
        placeholder: '此处插入文本……'
      },
      uploadUrl: 'https://www.liulongbin.top:8888/api/private/v1/upload',
      headers: {
        Authorization: window.sessionStorage.getItem('token')
      },
      image: '',
      empty: 'https://gw.alipayobjects.com/zos/antfincdn/ZHrcdLPrvN/empty.svg'
    }
  },
  methods: {
    async getCateList () {
      var {
        data
      } = await this.$http.get('categories')
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.cateList = data.data
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    },
    async cateChange () {
      if (this.active !== '1' && this.active !== '2') {
        return true
      }
      if (this.active === '1') {
        this.paramsToogle = 'many'
      } else if (this.active === '2') {
        this.paramsToogle = 'only'
      }
      var {
        data
      } = await this.$http.get(`categories/${this.goods.goods_cat[2]}/attributes`, {
        params: {
          sel: this.paramsToogle
        }
      })
      if (data.meta.status === 200) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        if (this.active === '1') {
          data.data.forEach((item) => {
            item.attr_vals = item.attr_vals.split(/,|\s/)
          })
          this.params1List = data.data
        } else if (this.active === '2') {
          data.data.forEach((item) => {
            item.attr_vals = item.attr_vals.replace(/(,|\s).*$/, '')
          })
          this.params2List = data.data
        }
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    },
    stepChange (newActive, oldActive) {
      if (oldActive !== '0') {
        return true
      }
      var result = false
      this.$refs.form.validate((valid) => {
        result = valid
        if (valid) {
          this.$message({
            type: 'success',
            showClose: true,
            message: '格式填写正确'
          })
        } else {
          this.$message({
            type: 'error',
            showClose: true,
            message: '格式填写错误'
          })
        }
      })
      return result
    },
    getImgPreview (file) {
      if (file.status === 'success') {
        this.image = file.response.data.url
      } else {
        this.image = ''
      }
    },
    addUpload (res, file, fileList) {
      this.goods.pics.push({
        pic: file.response.data.tmp_path
      })
    },
    delUpload (file, fileList) {
      this.goods.pics.splice(this.goods.pics.findIndex((item) => {
        return item.pic === file.response.data.tmp_path
      }), 1)
    },
    async mapGoods () {
      const ctx = _.cloneDeep(this.goods)
      ctx.goods_cat = this.goods.goods_cat.join()
      this.params1List.forEach((item) => {
        ctx.attrs.push({
          attr_id: item.attr_id,
          attr_value: item.attr_vals.join()
        })
      })
      this.params2List.forEach((item) => {
        ctx.attrs.push({
          attr_id: item.attr_id,
          attr_value: item.attr_vals
        })
      })
      var {
        data
      } = await this.$http.post('goods', ctx)
      if (data.meta.status === 201) {
        this.$message({
          type: 'success',
          showClose: true,
          message: data.meta.msg
        })
        this.$router.push({
          name: 'goods'
        })
      } else {
        this.$message({
          type: 'error',
          showClose: true,
          message: data.meta.msg
        })
      }
    }
  },
  created () {
    this.getCateList()
  }
}
</script>

<style lang="less" scoped>
  #goodsadd {
    position: relative;
    width: 100%;

    .el-card {
      margin-top: 20px;

      .el-card__header>div {
        white-space: nowrap;

        .el-alert {
          margin-bottom: 18px;
        }
      }

      .el-checkbox {
        width: 100%;
        margin: 0;
      }

      .el-upload__prev {
        box-sizing: border-box;
        margin-left: 10px;
        border: 1px solid #d9d9d9;
        border-radius: 6px;
      }

      .el-button {
        width: 360px;
        margin-top: 10px;
      }
    }
  }
</style>
