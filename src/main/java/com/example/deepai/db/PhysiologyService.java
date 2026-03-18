package com.example.deepai.db;

import com.example.deepai.db.bean.Physiology;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 生理指标服务类
 */
@Service
public class PhysiologyService {

    @Autowired
    private PhysiologyMapper physiologyMapper;

    /**
     * 获取所有生理指标记录
     */
    public Map<String, Object> getAllPhysiologies() {
        Map<String, Object> result = new HashMap<>();
        try {
            List<Physiology> physiologies = physiologyMapper.findAll();
            result.put("success", true);
            result.put("data", physiologies);
            result.put("total", physiologies.size());
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", "获取生理指标记录失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 分页获取生理指标记录
     */
    public Map<String, Object> getPhysiologiesByPage(Integer page, Integer size) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (page == null || page < 1) page = 1;
            if (size == null || size < 1) size = 10;

            int start = (page - 1) * size;
            List<Physiology> physiologies = physiologyMapper.findByPage(start, size);
            int total = physiologyMapper.count();

            result.put("success", true);
            result.put("data", physiologies);
            result.put("total", total);
            result.put("page", page);
            result.put("size", size);
            result.put("totalPages", (int) Math.ceil((double) total / size));
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", "分页查询失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 根据ID获取生理指标记录
     */
    public Map<String, Object> getPhysiologyById(Integer recordId) {
        Map<String, Object> result = new HashMap<>();
        try {
            Physiology physiology = physiologyMapper.findById(recordId);
            if (physiology != null) {
                result.put("success", true);
                result.put("data", physiology);
            } else {
                result.put("success", false);
                result.put("error", "未找到该生理指标记录");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", "查询失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 添加生理指标记录
     */
    public Map<String, Object> addPhysiology(Physiology physiology) {
        Map<String, Object> result = new HashMap<>();
        try {
            // 数据验证
            if (physiology.getUserId() == null) {
                result.put("success", false);
                result.put("error", "用户ID不能为空");
                return result;
            }
            if (physiology.getName() == null || physiology.getName().trim().isEmpty()) {
                result.put("success", false);
                result.put("error", "姓名不能为空");
                return result;
            }

            // 设置默认值
            if (physiology.getMeasurementTime() == null) {
                physiology.setMeasurementTime(java.time.LocalDateTime.now().toString());
            }

            int rows = physiologyMapper.insert(physiology);
            if (rows > 0) {
                result.put("success", true);
                result.put("data", physiology);
                result.put("message", "添加成功");
            } else {
                result.put("success", false);
                result.put("error", "添加失败");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", "添加失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 更新生理指标记录
     */
    public Map<String, Object> updatePhysiology(Physiology physiology) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (physiology.getRecordId() == null) {
                result.put("success", false);
                result.put("error", "记录ID不能为空");
                return result;
            }

            int rows = physiologyMapper.update(physiology);
            if (rows > 0) {
                result.put("success", true);
                result.put("message", "更新成功");
            } else {
                result.put("success", false);
                result.put("error", "更新失败，记录不存在");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", "更新失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 删除生理指标记录
     */
    public Map<String, Object> deletePhysiology(Integer recordId) {
        Map<String, Object> result = new HashMap<>();
        try {
            int rows = physiologyMapper.delete(recordId);
            if (rows > 0) {
                result.put("success", true);
                result.put("message", "删除成功");
            } else {
                result.put("success", false);
                result.put("error", "删除失败，记录不存在");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", "删除失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 搜索生理指标记录
     */
    public Map<String, Object> searchPhysiologies(String keyword, Integer page, Integer size) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (page == null || page < 1) page = 1;
            if (size == null || size < 1) size = 10;

            Map<String, Object> params = new HashMap<>();
            if (keyword != null && !keyword.trim().isEmpty()) {
                // 判断是用户ID还是姓名
                if (keyword.matches("\\d+")) {
                    params.put("userId", Integer.parseInt(keyword));
                } else {
                    params.put("name", keyword.trim());
                }
            }

            int start = (page - 1) * size;
            params.put("start", start);
            params.put("size", size);

            List<Physiology> physiologies = physiologyMapper.findByCondition(params);
            int total = physiologyMapper.countByCondition(params);

            result.put("success", true);
            result.put("data", physiologies);
            result.put("total", total);
            result.put("page", page);
            result.put("size", size);
            result.put("totalPages", (int) Math.ceil((double) total / size));
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", "搜索失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 获取用户最新的生理指标记录
     */
    public Map<String, Object> getLatestPhysiology(Integer userId) {
        Map<String, Object> result = new HashMap<>();
        try {
            Physiology physiology = physiologyMapper.findLatestByUserId(userId);
            result.put("success", true);
            result.put("data", physiology);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", "获取最新记录失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 计算BMI
     */
    public BigDecimal calculateBMI(BigDecimal weight, BigDecimal height) {
        if (weight == null || height == null || height.compareTo(BigDecimal.ZERO) == 0) {
            return null;
        }
        // BMI = 体重(kg) / 身高(m)^2
        BigDecimal heightInMeter = height.divide(new BigDecimal("100"), 2, BigDecimal.ROUND_HALF_UP);
        return weight.divide(heightInMeter.multiply(heightInMeter), 1, BigDecimal.ROUND_HALF_UP);
    }

    /**
     * 获取用户生理指标历史记录
     */
    public Map<String, Object> getPhysiologyHistory(Integer userId, Integer limit) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (userId == null) {
                result.put("success", false);
                result.put("error", "用户ID不能为空");
                return result;
            }

            if (limit == null || limit < 1) {
                limit = 10; // 默认返回10条记录
            }

            // 调用Mapper方法获取用户历史记录
            List<Physiology> history = physiologyMapper.findHistoryByUserId(userId, limit);

            result.put("success", true);
            result.put("data", history);
            result.put("total", history.size());
            result.put("userId", userId);
            result.put("limit", limit);

        } catch (Exception e) {
            result.put("success", false);
            result.put("error", "获取历史记录失败: " + e.getMessage());
        }
        return result;
    }
}