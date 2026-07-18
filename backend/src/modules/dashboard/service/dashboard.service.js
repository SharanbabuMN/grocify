import * as dashboardRepo from '../repository/dashboard.repository.js';

export const getDashboardSummary = async (storeId) => {
  return await dashboardRepo.getKPIs(storeId);
};

export const getOutstandingTrend = async (storeId) => {
  const kpis = await dashboardRepo.getKPIs(storeId);
  const currentTotal = Number(kpis.totalOutstanding);
  
  const dailyLedgerAggregates = await dashboardRepo.getLedgerAggregatesByDay(storeId, 30);
  
  // dailyLedgerAggregates is an array: { date: Date, transaction_type: string, total: Decimal }
  // We need to group by date
  const changeByDate = {};
  for (const row of dailyLedgerAggregates) {
    const dateStr = row.date.toISOString().split('T')[0];
    if (!changeByDate[dateStr]) changeByDate[dateStr] = 0;
    
    // Assuming CREDIT adds to outstanding, PAYMENT reduces it
    if (row.transaction_type === 'CREDIT' || row.transaction_type === 'OPENING_BALANCE') {
      changeByDate[dateStr] += Number(row.total);
    } else if (row.transaction_type === 'PAYMENT' || row.transaction_type === 'REVERSAL') {
      changeByDate[dateStr] -= Number(row.total);
    }
  }

  // Generate last 30 days dates
  const trend = [];
  let runningBalance = currentTotal;
  
  // We iterate backwards from today to 30 days ago
  const today = new Date();
  for (let i = 0; i <= 30; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    
    trend.unshift({
      date: dateStr,
      outstanding: Math.max(0, runningBalance) // Cannot be negative ideally
    });
    
    // Subtract this day's net change to get yesterday's closing balance
    if (changeByDate[dateStr]) {
      runningBalance -= changeByDate[dateStr];
    }
  }

  return trend;
};

export const getSalesVsPayments = async (storeId) => {
  const monthlyAggregates = await dashboardRepo.getSalesPaymentsMonthly(storeId);
  
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const chartData = {};
  
  // Initialize current year months up to current month
  const currentMonth = new Date().getMonth();
  for (let i = 0; i <= currentMonth; i++) {
    chartData[i + 1] = { name: months[i], sales: 0, payments: 0 };
  }

  for (const row of monthlyAggregates) {
    const m = Number(row.month);
    if (!chartData[m]) continue;
    if (row.transaction_type === 'CREDIT') {
      chartData[m].sales += Number(row.total);
    } else if (row.transaction_type === 'PAYMENT') {
      chartData[m].payments += Number(row.total);
    }
  }

  return Object.values(chartData);
};

export const getTrustLevelDistribution = async (storeId) => {
  return await dashboardRepo.getTrustLevelDistribution(storeId);
};

export const getTopDebtors = async (storeId) => {
  return await dashboardRepo.getTopDebtors(storeId);
};

export const getRecentActivities = async (storeId) => {
  return await dashboardRepo.getRecentActivities(storeId);
};

export const getAlerts = async (storeId) => {
  return await dashboardRepo.getAlerts(storeId);
};
