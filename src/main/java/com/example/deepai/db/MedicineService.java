package com.example.deepai.db;


import com.example.deepai.db.bean.Medicine;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class MedicineService {

    @Autowired
    private MedicineMapper medicineMapper;

    /**
     * 获取所有药品
     */
    public Map<String, Object> getAllMedicines() {
        Map<String, Object> result = new HashMap<>();
        try {
            List<Medicine> medicines = medicineMapper.selectAllMedicines();
            result.put("success", true);
            result.put("data", medicines);
            result.put("message", "查询成功");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "查询失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 根据ID获取药品详情
     */
    public Map<String, Object> getMedicineById(Integer medicineId) {
        Map<String, Object> result = new HashMap<>();
        try {
            Medicine medicine = medicineMapper.selectMedicineById(medicineId);
            if (medicine != null) {
                result.put("success", true);
                result.put("data", medicine);
                result.put("message", "查询成功");
            } else {
                result.put("success", false);
                result.put("message", "药品不存在");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "查询失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 根据名称搜索药品
     */
    public Map<String, Object> searchMedicinesByName(String name) {
        Map<String, Object> result = new HashMap<>();
        try {
            List<Medicine> medicines = medicineMapper.selectMedicinesByName(name);
            result.put("success", true);
            result.put("data", medicines);
            result.put("message", "搜索成功");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "搜索失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 添加药品
     */
    public Map<String, Object> addMedicine(Medicine medicine) {
        Map<String, Object> result = new HashMap<>();
        try {
            // 数据验证
            if (medicine.getGeneric_name() == null || medicine.getGeneric_name().trim().isEmpty()) {
                result.put("success", false);
                result.put("message", "药品通用名称不能为空");
                return result;
            }

            int insertResult = medicineMapper.insertMedicine(medicine);
            if (insertResult > 0) {
                result.put("success", true);
                result.put("data", medicine);
                result.put("message", "添加药品成功");
            } else {
                result.put("success", false);
                result.put("message", "添加药品失败");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "添加失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 更新药品信息
     */
    public Map<String, Object> updateMedicine(Medicine medicine) {
        Map<String, Object> result = new HashMap<>();
        try {
            // 数据验证
            if (medicine.getMedicine_id() == null) {
                result.put("success", false);
                result.put("message", "药品ID不能为空");
                return result;
            }

            if (medicine.getGeneric_name() == null || medicine.getGeneric_name().trim().isEmpty()) {
                result.put("success", false);
                result.put("message", "药品通用名称不能为空");
                return result;
            }

            int updateResult = medicineMapper.updateMedicine(medicine);
            if (updateResult > 0) {
                result.put("success", true);
                result.put("message", "更新药品成功");
            } else {
                result.put("success", false);
                result.put("message", "更新失败，药品不存在");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "更新失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 删除药品
     */
    public Map<String, Object> deleteMedicine(Integer medicineId) {
        Map<String, Object> result = new HashMap<>();
        try {
            int deleteResult = medicineMapper.deleteMedicine(medicineId);
            if (deleteResult > 0) {
                result.put("success", true);
                result.put("message", "删除药品成功");
            } else {
                result.put("success", false);
                result.put("message", "删除失败，药品不存在");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "删除失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 获取药品总数
     */
    public Map<String, Object> getMedicineCount() {
        Map<String, Object> result = new HashMap<>();
        try {
            int count = medicineMapper.countMedicines();
            result.put("success", true);
            result.put("count", count);
            result.put("message", "获取药品数量成功");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "获取药品数量失败: " + e.getMessage());
        }
        return result;
    }

    /**
     * 分页查询药品
     */
    public Map<String, Object> getMedicinesByPage(int page, int size) {
        Map<String, Object> result = new HashMap<>();
        try {
            int offset = (page - 1) * size;
            List<Medicine> medicines = medicineMapper.selectMedicinesByPage(offset, size);
            int totalRecords = medicineMapper.countMedicines();
            int totalPages = (int) Math.ceil((double) totalRecords / size);

            result.put("success", true);
            result.put("data", medicines);
            result.put("totalRecords", totalRecords);
            result.put("totalPages", totalPages);
            result.put("currentPage", page);
            result.put("pageSize", size);
            result.put("message", "查询成功");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "查询失败: " + e.getMessage());
        }
        return result;
    }

}