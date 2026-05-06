<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useUserStore } from '@/stores/user'
import * as echarts from 'echarts'
import {
  User,
  View,
  Money,
  ShoppingCart
} from '@element-plus/icons-vue'

const userStore = useUserStore()
const username = computed(() => userStore.userInfo?.username || 'Admin')

const currentTime = computed(() => {
    const hour = new Date().getHours()
    if (hour < 6) return '凌晨好'
    if (hour < 9) return '早上好'
    if (hour < 12) return '上午好'
    if (hour < 14) return '中午好'
    if (hour < 17) return '下午好'
    if (hour < 19) return '傍晚好'
    return '晚上好'
})

// Mock Data
const stats = [
    { title: '总用户数', value: '12,580', icon: User, color: '#40c9c6', growth: '+5%' },
    { title: '总访问量', value: '88,420', icon: View, color: '#36a3f7', growth: '+12%' },
    { title: '支付金额', value: '¥ 123,456', icon: Money, color: '#f4516c', growth: '-2%' },
    { title: '订单数量', value: '6,560', icon: ShoppingCart, color: '#34bfa3', growth: '+8%' },
]

// Chart Logic
const chartRef = ref<HTMLElement>()
let chartInstance: echarts.ECharts | null = null

const initChart = () => {
    if (!chartRef.value) return
    chartInstance = echarts.init(chartRef.value)
    
    chartInstance.setOption({
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'cross' }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: '3%', // Adjust for title being external
            containLabel: true
        },
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
            axisLine: { lineStyle: { color: '#909399' } }
        },
        yAxis: {
            type: 'value',
            axisLine: { show: false },
            axisTick: { show: false },
            splitLine: { lineStyle: { color: '#f0f2f5' } }
        },
        series: [
            {
                name: '访问量',
                type: 'line',
                smooth: true,
                symbol: 'none',
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
                        { offset: 1, color: 'rgba(64, 158, 255, 0)' }
                    ])
                },
                itemStyle: { color: '#409eff' },
                data: [820, 932, 901, 934, 1290, 1330, 1320]
            }
        ]
    })
}

const resizeHandler = () => {
    chartInstance?.resize()
}

onMounted(() => {
    nextTick(() => {
        initChart()
        window.addEventListener('resize', resizeHandler)
    })
})

onBeforeUnmount(() => {
    window.removeEventListener('resize', resizeHandler)
    chartInstance?.dispose()
})
</script>

<template>
  <div class="dashboard-container">
    <!-- Welcome Banner -->
    <div class="welcome-card card">
        <div class="welcome-left">
            <div class="avatar-box">
                <img src="https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif" alt="avatar">
            </div>
            <div class="welcome-text">
                <h3>{{ currentTime }}，{{ username }}，祝你开心每一天！</h3>
                <p>今日天气不错，继续加油！ | 前端开发者 | CMS 管理系统</p>
            </div>
        </div>
        <div class="welcome-right">
            <div class="stat-item">
                <span class="label">项目数</span>
                <span class="value">12</span>
            </div>
            <div class="stat-item">
                <span class="label">待办</span>
                <span class="value">3/10</span>
            </div>
            <div class="stat-item">
                <span class="label">消息</span>
                <span class="value">8</span>
            </div>
        </div>
    </div>

    <!-- Stats Grid -->
    <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :lg="6" v-for="item in stats" :key="item.title">
            <div class="stat-card card">
                <div class="stat-icon" :style="{ color: item.color, backgroundColor: item.color + '15' }">
                    <component :is="item.icon" />
                </div>
                <div class="stat-info">
                    <div class="stat-title">{{ item.title }}</div>
                    <div class="stat-value">{{ item.value }}</div>
                    <div class="stat-growth" :class="{ up: item.growth.startsWith('+'), down: item.growth.startsWith('-') }">
                        <span class="growth-label">较上周</span>
                        {{ item.growth }}
                    </div>
                </div>
            </div>
        </el-col>
    </el-row>

    <!-- Main Content Area -->
    <el-row :gutter="20" class="card-row">
        <!-- Monthly Sales Chart -->
        <el-col :xs="24" :lg="16" class="card-col">
            <div class="chart-card card">
                <div class="card-header">
                    <span>访问趋势</span>
                </div>
                <div ref="chartRef" class="chart-container"></div>
            </div>
        </el-col>
        <!-- Recent Activity -->
        <el-col :xs="24" :lg="8" class="card-col">
             <div class="activity-card card">
                <div class="card-header">
                    <span>最近动态</span>
                </div>
                <div class="activity-list">
                    <div class="activity-item" v-for="i in 5" :key="i">
                        <div class="activity-avatar" :style="{ backgroundColor: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399'][i-1] }"></div>
                        <div class="activity-content">
                            <div class="activity-title">用户 <strong>User-{{i}}</strong> 更新了项目状态</div>
                            <div class="activity-time">{{ i * 10 }} 分钟前</div>
                        </div>
                    </div>
                </div>
            </div>
        </el-col>
    </el-row>
  </div>
</template>

<style scoped lang="scss">
.dashboard-container {
    .card {
        background: #fff;
        border-radius: 8px;
        padding: 20px;
        margin-bottom: 20px;
        box-shadow: 0 1px 2px 0 rgba(0,0,0,0.05);
        transition: all 0.3s;
        
        &:hover {
            box-shadow: 0 4px 12px 0 rgba(0,0,0,0.1);
        }
    }

    // Welcome Banner
    .welcome-card {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;

        .welcome-left {
            display: flex;
            align-items: center;
            
            .avatar-box {
                margin-right: 20px;
                img {
                    width: 64px;
                    height: 64px;
                    border-radius: 50%;
                }
            }

            .welcome-text {
                h3 {
                    margin: 0 0 10px 0;
                    font-size: 20px;
                    font-weight: 600;
                    color: #303133;
                }
                p {
                    margin: 0;
                    color: #909399;
                    font-size: 14px;
                }
            }
        }

        .welcome-right {
           display: flex;
           gap: 40px;
           margin-top: 10px;

           @media screen and (max-width: 768px) {
               width: 100%;
               justify-content: space-around;
               margin-top: 20px;
           }
           
           .stat-item {
               display: flex;
               flex-direction: column;
               align-items: flex-end;
               
               .label {
                   color: #909399;
                   font-size: 14px;
                   margin-bottom: 5px;
               }
               .value {
                   font-size: 24px;
                   font-weight: 500;
                   color: #303133;
               }
           }
        }
    }

    // Stat Cards with Gradient
    .stat-card {
        display: flex;
        align-items: center;
        padding: 24px;
        background: linear-gradient(135deg, var(--bg-component) 0%, var(--gray-2) 100%);
        border: 1px solid var(--border-color-split);
        position: relative;
        overflow: hidden;
        
        &::before {
            content: '';
            position: absolute;
            top: 0;
            right: 0;
            width: 100px;
            height: 100px;
            background: var(--bg-hover);
            border-radius: 50%;
            transform: translate(30%, -30%);
            opacity: 0.5;
        }

        .stat-icon {
            width: 64px;
            height: 64px;
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 20px;
            font-size: 32px;
            position: relative;
            z-index: 1;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            transition: all var(--transition-base);
        }
        
        &:hover .stat-icon {
            transform: scale(1.1) rotate(5deg);
            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
        }

        .stat-info {
            position: relative;
            z-index: 1;
            flex: 1;
            
            .stat-title {
                color: var(--text-secondary);
                font-size: 13px;
                margin-bottom: 8px;
                letter-spacing: 0.5px;
            }
            .stat-value {
                color: var(--text-primary);
                font-size: 28px;
                font-weight: 700;
                margin-bottom: 8px;
                letter-spacing: -0.5px;
            }
            .stat-growth {
                font-size: 12px;
                font-weight: 500;
                
                &.up { color: var(--success-color); }
                &.down { color: var(--danger-color); }
                
                .growth-label {
                    color: var(--text-tertiary);
                    margin-right: 4px;
                }
            }
        }
    }
    
    // Main Content
    .card-row {
        display: flex;
        flex-wrap: wrap;
        align-items: stretch;
    }

    .card-col {
        display: flex;
        flex-direction: column;
    }

    .chart-card {
        height: 100%;
        min-height: 400px;
        display: flex;
        flex-direction: column;
        background: linear-gradient(to bottom, #fff 0%, #fafafa 100%);
        border: 1px solid var(--border-color-split);
        
        .card-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            font-weight: 600;
            font-size: 16px;
        }
        
        .chart-container {
            flex: 1;
            width: 100%;
            min-height: 300px;
        }
    }
    
    .activity-card {
        height: 100%; // Match chart card (or stretch)
        min-height: 400px;
        
        .card-header {
            margin-bottom: 20px;
            font-weight: 600;
            font-size: 16px;
        }
        
        .activity-list {
            .activity-item {
                display: flex;
                align-items: center;
                padding-bottom: 20px;
                margin-bottom: 20px;
                border-bottom: 1px solid #f0f2f5;
                
                &:last-child {
                    border-bottom: none;
                    margin-bottom: 0;
                    padding-bottom: 0;
                }
                
                .activity-avatar {
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    margin-right: 15px;
                    flex-shrink: 0;
                }
                
                .activity-content {
                    .activity-title {
                        font-size: 14px;
                        margin-bottom: 5px;
                        color: #606266;
                    }
                    .activity-time {
                        font-size: 12px;
                        color: #909399;
                    }
                }
            }
        }
    }
}
</style>
