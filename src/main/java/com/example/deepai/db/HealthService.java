package com.example.deepai.db;

import com.example.deepai.db.bean.Health;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class HealthService {

    @Autowired
    private HealthMapper healthMapper;

    /**
     * 获取所有健康档案
     */
    public Map<String, Object> getAllHealths() {
        Map<String, Object> result = new HashMap<>();
        try {
            List<Health> healths = healthMapper.selectAllHealths();
            result.put("success", true);
            result.put("data", healths);
            result.put("total", healths.size());
            result.put("message", "获取健康档案列表成功");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "获取健康档案列表失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 搜索健康档案
     */
    public Map<String, Object> searchHealths(String keyword) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (keyword == null || keyword.trim().isEmpty()) {
                result.put("success", false);
                result.put("message", "请输入搜索关键词");
                return result;
            }

            String searchKeyword = keyword.trim();
            List<Health> healths = healthMapper.selectHealthsByKeyword(searchKeyword);

            result.put("success", true);
            result.put("data", healths);
            result.put("total", healths.size());
            result.put("keyword", searchKeyword);
            result.put("message", healths.isEmpty() ? "未找到匹配的健康档案" : "找到 " + healths.size() + " 条记录");

        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "搜索失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 根据ID获取健康档案详情
     */
    public Map<String, Object> getHealthById(int recordId) {
        Map<String, Object> result = new HashMap<>();
        try {
            Health health = healthMapper.selectHealthById(recordId);
            if (health != null) {
                result.put("success", true);
                result.put("data", health);
                result.put("message", "获取健康档案详情成功");
            } else {
                result.put("success", false);
                result.put("message", "未找到该健康档案");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "获取健康档案详情失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 添加健康档案
     */
    public Map<String, Object> addHealth(Health health) {
        Map<String, Object> result = new HashMap<>();
        try {
            // 验证必填字段
            if (health.getName() == null || health.getName().trim().isEmpty()) {
                result.put("success", false);
                result.put("message", "姓名不能为空");
                return result;
            }

            if (health.getUser_id() <= 0) {
                result.put("success", false);
                result.put("message", "用户ID必须大于0");
                return result;
            }

            int affectedRows = healthMapper.insertHealth(health);
            if (affectedRows > 0) {
                result.put("success", true);
                result.put("data", health);
                result.put("message", "健康档案添加成功");
            } else {
                result.put("success", false);
                result.put("message", "健康档案添加失败");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "添加失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 更新健康档案
     */
    public Map<String, Object> updateHealth(Health health) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (health.getRecord_id() <= 0) {
                result.put("success", false);
                result.put("message", "记录ID无效");
                return result;
            }

            int affectedRows = healthMapper.updateHealth(health);
            if (affectedRows > 0) {
                result.put("success", true);
                result.put("message", "健康档案更新成功");
            } else {
                result.put("success", false);
                result.put("message", "健康档案更新失败，可能不存在该记录");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "更新失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 删除健康档案
     */
    public Map<String, Object> deleteHealth(int recordId) {
        Map<String, Object> result = new HashMap<>();
        try {
            int affectedRows = healthMapper.deleteHealth(recordId);
            if (affectedRows > 0) {
                result.put("success", true);
                result.put("message", "健康档案删除成功");
            } else {
                result.put("success", false);
                result.put("message", "健康档案删除失败，可能不存在该记录");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "删除失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 分页查询
     */
    public Map<String, Object> getHealthsByPage(int page, int size) {
        Map<String, Object> result = new HashMap<>();
        try {
            int offset = (page - 1) * size;
            List<Health> healths = healthMapper.selectHealthsByPage(offset, size);
            int total = healthMapper.countHealths();

            result.put("success", true);
            result.put("data", healths);
            result.put("currentPage", page);
            result.put("pageSize", size);
            result.put("totalRecords", total);
            result.put("totalPages", (int) Math.ceil((double) total / size));
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "分页查询失败: " + e.getMessage());
        }
        return result;
    }
}
