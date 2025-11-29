import { ApiResponse, AttendanceLog, Employee, UserRole, ShiftAssignment, ShiftType, JobdeskSubmission, DailyPerformanceSnapshot, PerformanceReview, Payslip, LeaveRequest, EmployeeArea, SHIFT_COLORS } from "../types";



// BASE URL BACKEND
const BASE_URL = "https://api.pawonsalam.my.id/api";

// Helper untuk request
const request = async <T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> => {
    try {
        const url = `${BASE_URL}${endpoint}`;
        const headers = {
            "Content-Type": "application/json",
            ...options?.headers,
        };

        const response = await fetch(url, { ...options, headers });
        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                message: data.message || "Terjadi kesalahan pada server",
            };
        }

        return data;
    } catch (error) {
        console.error(`API Error [${endpoint}]:`, error);
        return {
            success: false,
            message: "Gagal terhubung ke server. Periksa koneksi internet Anda.",
        };
    }
};

export const authApi = {
    login: async (credentials: { phone: string; pin: string; deviceId?: string }): Promise<ApiResponse<Employee>> => {
        return request<Employee>("/auth/login", {
            method: "POST",
            body: JSON.stringify(credentials),
        });
    },
    loginSuperAdmin: async (email: string, password: string): Promise<ApiResponse<Employee>> => {
        return request<Employee>("/auth/login-admin", { // Asumsi endpoint
            method: "POST",
            body: JSON.stringify({ email, password }),
        });
    }
};

export const employeeApi = {
    getAll: async (): Promise<ApiResponse<Employee[]>> => {
        return request<Employee[]>("/employees");
    },
    addEmployee: async (data: any): Promise<ApiResponse<Employee>> => {
        return request<Employee>("/employees", {
            method: "POST",
            body: JSON.stringify(data),
        });
    },
    updateEmployee: async (id: string, data: any): Promise<ApiResponse<Employee>> => {
        return request<Employee>(`/employees/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });
    },
    getBirthdays: async (): Promise<ApiResponse<Employee[]>> => {
        return request<Employee[]>("/employees/birthdays");
    }
};

export const attendanceApi = {
    getTodayLog: async (employeeId: string): Promise<ApiResponse<AttendanceLog>> => {
        return request<AttendanceLog>(`/attendance/today/${employeeId}`);
    },
    checkIn: async (data: any): Promise<ApiResponse<AttendanceLog>> => {
        return request<AttendanceLog>("/attendance/check-in", {
            method: "POST",
            body: JSON.stringify(data),
        });
    },
    checkOut: async (logId: string): Promise<ApiResponse<AttendanceLog>> => {
        return request<AttendanceLog>("/attendance/check-out", {
            method: "POST",
            body: JSON.stringify({ logId }),
        });
    },
    getHistory: async (employeeId: string): Promise<ApiResponse<AttendanceLog[]>> => {
        return request<AttendanceLog[]>(`/attendance/history/${employeeId}`);
    },
    getAllToday: async (): Promise<ApiResponse<AttendanceLog[]>> => {
        return request<AttendanceLog[]>("/attendance/today");
    },
    getTodaySchedule: async (employeeId: string) => {
        return request<any>(`/shifts/today/${employeeId}`);
    },
    updateLog: async (logId: string, updates: any) => {
        return request<AttendanceLog>(`/attendance/${logId}`, {
            method: "PUT",
            body: JSON.stringify(updates),
        });
    }
};

export const jobdeskApi = {
    getItems: async (): Promise<ApiResponse<any>> => {
        return request<any>("/jobdesk/items");
    },
    getSubmission: async (employeeId: string, date: string): Promise<ApiResponse<JobdeskSubmission>> => {
        return request<JobdeskSubmission>(`/jobdesk?employeeId=${employeeId}&date=${date}`);
    },
    saveSubmission: async (data: JobdeskSubmission): Promise<ApiResponse<JobdeskSubmission>> => {
        return request<JobdeskSubmission>("/jobdesk", {
            method: "POST",
            body: JSON.stringify(data),
        });
    },
    getAllSubmissionsByDate: async (date: string): Promise<ApiResponse<JobdeskSubmission[]>> => {
        return request<JobdeskSubmission[]>(`/jobdesk/all?date=${date}`);
    },
    giveFeedback: async (id: string, note: string): Promise<ApiResponse<JobdeskSubmission>> => {
        return request<JobdeskSubmission>(`/jobdesk/${id}/feedback`, {
            method: "POST",
            body: JSON.stringify({ note }),
        });
    },
    submitReview: async (data: any): Promise<ApiResponse<PerformanceReview>> => {
        return request<PerformanceReview>("/performance/reviews", {
            method: "POST",
            body: JSON.stringify(data),
        });
    },
    getToday: async (employeeId: string): Promise<ApiResponse<JobdeskSubmission>> => {
        // Helper to match screen usage, defaults to today's date logic if needed or just proxies
        // But wait, the screen calls getToday(employeeId).
        // Backend has /api/jobdesk/today/:employeeId
        return request<JobdeskSubmission>(`/jobdesk/today/${employeeId}`);
    },
    submit: async (data: any): Promise<ApiResponse<any>> => {
        return request<any>("/jobdesk/submit", {
            method: "POST",
            body: JSON.stringify(data),
        });
    },
    submitFeedback: async (data: { employeeId: string; managerNote: string }) => {
        return request<any>('/jobdesk/feedback', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
};

export const performanceApi = {
    getDailySnapshot: async (employeeId: string, date: string): Promise<ApiResponse<DailyPerformanceSnapshot>> => {
        return request<DailyPerformanceSnapshot>(`/performance/snapshot?employeeId=${employeeId}&date=${date}`);
    },
    getSnapshotHistory: async (employeeId: string): Promise<ApiResponse<DailyPerformanceSnapshot[]>> => {
        return request<DailyPerformanceSnapshot[]>(`/performance/history/${employeeId}`);
    },
    updateDailySnapshot: async (employeeId: string, date: string, updates: any): Promise<ApiResponse<DailyPerformanceSnapshot>> => {
        return request<DailyPerformanceSnapshot>("/performance/snapshot", {
            method: "PUT",
            body: JSON.stringify({ employeeId, date, ...updates }),
        });
    },
    getReviews: async (employeeId: string): Promise<ApiResponse<PerformanceReview[]>> => {
        return request<PerformanceReview[]>(`/performance/reviews/${employeeId}`);
    },
    saveReview: async (review: any): Promise<ApiResponse<PerformanceReview>> => {
        return request<PerformanceReview>("/performance/reviews", {
            method: "POST",
            body: JSON.stringify(review),
        });
    },
    saveHRRecord: async (data: any) => request("/performance/hr-record", { method: "POST", body: JSON.stringify(data) }),
    saveSalarySlip: async (data: any) => request("/performance/salary-slip", { method: "POST", body: JSON.stringify(data) }),
    saveOperationalReport: async (data: any) => request("/performance/operational-report", { method: "POST", body: JSON.stringify(data) }),
    savePayroll: async (data: any) => request("/performance/payroll", { method: "POST", body: JSON.stringify(data) }),

    getDashboardStats: async (month: number, year: number): Promise<ApiResponse<any>> => {
        return request<any>(`/dashboard/stats?month=${month}&year=${year}`);
    },
    getEmployeeOfTheMonth: async (month: number, year: number): Promise<ApiResponse<any>> => {
        return request<any>(`/dashboard/employee-of-month?month=${month}&year=${year}`);
    }
};

export const shiftApi = {
    getMonthly: async (month: number, year: number): Promise<ApiResponse<ShiftAssignment[]>> => {
        return request<ShiftAssignment[]>(`/shifts?month=${month}&year=${year}`);
    },
    generateDefaults: async (month: number, year: number): Promise<ApiResponse<ShiftAssignment[]>> => {
        return request<ShiftAssignment[]>("/shifts/generate", {
            method: "POST",
            body: JSON.stringify({ month, year }),
        });
    },
    save: async (data: { employeeId: string; date: string; type: ShiftType; startTime?: string; endTime?: string; color?: string }): Promise<ApiResponse<ShiftAssignment>> => {
        return request<ShiftAssignment>("/shifts", {
            method: "POST",
            body: JSON.stringify(data),
        });
    },
    publish: async (month: number, year: number): Promise<ApiResponse<boolean>> => {
        return request<boolean>("/shifts/publish", {
            method: "POST",
            body: JSON.stringify({ month, year }),
        });
    }
};

export const payrollApi = {
    // ... existing payrollApi
    getPayslips: async (role: any, userId: any): Promise<ApiResponse<Payslip[]>> => {
        return request<Payslip[]>(`/payroll/payslips?role=${role}&userId=${userId}`);
    },
    getPayslipDetail: async (id: string): Promise<ApiResponse<Payslip>> => {
        return request<Payslip>(`/payroll/payslips/${id}`);
    },
    savePayslip: async (payslip: Payslip): Promise<ApiResponse<Payslip>> => {
        return request<Payslip>("/payroll/payslips", {
            method: "POST",
            body: JSON.stringify(payslip),
        });
    },
    sendPayslip: async (id: string): Promise<ApiResponse<Payslip>> => {
        return request<Payslip>(`/payroll/payslips/${id}/send`, { method: "POST" });
    }
};

export const leaveApi = {
    getHistory: async (id: string) => {
        return request<LeaveRequest[]>(`/leaves/${id}`);
    },
    submitRequest: async (data: any) => {
        return request<LeaveRequest>("/leaves", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
};

export const ownerApi = {
    getDashboardKPIs: async (month: number, year: number, location?: string): Promise<ApiResponse<any>> => {
        return request<any>(`/owner/kpis?month=${month}&year=${year}&location=${location || ''}`);
    }
};

export const adminApi = {
    getAuditLogs: async () => request("/admin/audit-logs"),
    getSystemSettings: async () => request("/admin/settings"),
    updateSystemSetting: async (key: string, value: any) => request("/admin/settings", { method: "PUT", body: JSON.stringify({ key, value }) }),
    impersonateByPhone: async (phone: string, reqId: string) => request(`/admin/impersonate`, { method: "POST", body: JSON.stringify({ phone, reqId }) }),
    logImpersonationStart: async (adminId?: string, targetId?: string) => request("/admin/impersonate/log", { method: "POST", body: JSON.stringify({ adminId, targetId }) })
};

export const messageApi = {
    getUnreadCount: async (userId: string, role: string): Promise<ApiResponse<{ count: number }>> => {
        // Mock implementation
        return { success: true, message: "Success", data: { count: 0 } };
    }
};

// --- UTILS ---
export const getShiftTimes = (type: ShiftType, date: string) => {
    if (type === ShiftType.OFF) return { start: '', end: '' };
    if (type === ShiftType.MORNING) return { start: '10:00', end: '20:00' };
    if (type === ShiftType.MIDDLE) return { start: '11:00', end: '21:00' };
    return { start: '09:00', end: '18:00' };
};

export const checkConnection = async (): Promise<boolean> => {
    try {
        const res = await fetch(`${BASE_URL}/health`);
        return res.ok;
    } catch (e) {
        return false;
    }
};

export const getStoredBaseUrl = () => BASE_URL;
export const saveBaseUrl = (url: string) => { /* Read-only in this config */ };