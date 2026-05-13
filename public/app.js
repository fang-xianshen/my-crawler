const { createApp } = Vue;

createApp({
  data() {
    return {
      loading: false,
      updateTime: null,
      currentPlatform: 'weibo',
      allData: null,
      platformList: [
        { name: 'weibo', displayName: '微博' },
        { name: 'baidu', displayName: '百度' },
        { name: 'zhihu', displayName: '知乎' },
        { name: 'bilibili', displayName: 'B 站' },
        { name: 'douyin', displayName: '抖音' }
      ],
      barChart: null,
      pieChart: null
    };
  },

  computed: {
    currentHotspots() {
      if (!this.allData || !this.allData.platforms) return [];
      const platform = this.allData.platforms[this.currentPlatform];
      return platform ? (platform.hotspots || []) : [];
    },

    platformStatus() {
      if (!this.allData || !this.allData.platforms) return {};
      return this.allData.platforms;
    }
  },

  mounted() {
    this.fetchData();
    // 每 30 秒检查更新
    setInterval(this.fetchData, 30000);
    // 窗口可见时刷新
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.fetchData();
      }
    });
  },

  methods: {
    async fetchData() {
      this.loading = true;
      try {
        const res = await fetch('/api/hotspots');
        this.allData = await res.json();
        this.updateTime = this.allData.updateTime;

        // 初始化图表
        this.$nextTick(() => {
          this.initCharts();
        });
      } catch (error) {
        console.error('获取数据失败:', error);
      } finally {
        this.loading = false;
      }
    },

    async refresh() {
      this.loading = true;
      try {
        const res = await fetch('/api/refresh', { method: 'POST' });
        this.allData = await res.json();
        this.updateTime = this.allData.updateTime;

        this.$nextTick(() => {
          this.initCharts();
        });
      } catch (error) {
        console.error('刷新失败:', error);
        alert('刷新失败，请稍后重试');
      } finally {
        this.loading = false;
      }
    },

    selectPlatform(name) {
      this.currentPlatform = name;
      this.$nextTick(() => {
        this.initCharts();
      });
    },

    getCurrentPlatformName() {
      const platform = this.platformList.find(p => p.name === this.currentPlatform);
      return platform ? platform.displayName : '';
    },

    getRankClass(rank) {
      if (rank === 1) return 'rank-1';
      if (rank === 2) return 'rank-2';
      if (rank === 3) return 'rank-3';
      return '';
    },

    formatTime(isoString) {
      if (!isoString) return '';
      const date = new Date(isoString);
      const now = new Date();
      const diff = now - date;

      if (diff < 60000) return '刚刚';
      if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
      if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
      return date.toLocaleString('zh-CN');
    },

    formatNumber(num) {
      if (!num) return '';
      if (num >= 100000000) return (num / 100000000).toFixed(1) + '亿';
      if (num >= 10000) return (num / 10000).toFixed(1) + '万';
      return num.toString();
    },

    initCharts() {
      this.initBarChart();
      this.initPieChart();
    },

    initBarChart() {
      const el = this.$refs.barChart;
      if (!el) return;

      if (this.barChart) {
        this.barChart.dispose();
      }

      this.barChart = echarts.init(el);

      const hotspots = this.currentHotspots.slice(0, 10);
      const names = hotspots.map((item, i) => `${item.rank}. ${item.title.length > 8 ? item.title.slice(0, 8) + '...' : item.title}`);
      const values = hotspots.map(item => {
        const val = parseInt(item.hotValue) || item.play || 0;
        return val > 0 ? val : (10 - item.rank) * 1000;
      });

      const option = {
        grid: { top: 10, right: 10, bottom: 30, left: 40 },
        xAxis: {
          type: 'value',
          axisLabel: {
            formatter: (val) => {
              if (val >= 10000) return (val / 10000).toFixed(0) + '万';
              return val;
            }
          }
        },
        yAxis: {
          type: 'category',
          data: names,
          axisLabel: { fontSize: 11 }
        },
        series: [{
          type: 'bar',
          data: values,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#667eea' },
              { offset: 1, color: '#764ba2' }
            ])
          },
          barWidth: '60%'
        }]
      };

      this.barChart.setOption(option);
    },

    initPieChart() {
      const el = this.$refs.pieChart;
      if (!el) return;

      if (this.pieChart) {
        this.pieChart.dispose();
      }

      this.pieChart = echarts.init(el);

      const data = this.platformList.map(p => {
        const platformData = this.allData?.platforms?.[p.name];
        const count = platformData?.hotspots?.length || 0;
        const status = platformData?.status;
        return {
          name: p.displayName,
          value: count,
          status: status
        };
      }).filter(item => item.value > 0);

      const option = {
        tooltip: {
          formatter: '{b}: {c}条'
        },
        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 5,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: true,
            formatter: '{b}'
          },
          data: data.map((item, i) => ({
            name: item.name,
            value: item.value,
            itemStyle: {
              color: ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe'][i % 5]
            }
          }))
        }]
      };

      this.pieChart.setOption(option);
    }
  }
}).mount('#app');
