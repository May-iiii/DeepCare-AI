package com.example.deepai.controller;

import com.example.deepai.db.MedicineService;
import com.example.deepai.db.bean.Medicine;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/medicine")
@CrossOrigin(origins = "*") // 允许前端跨域访问
public class MedicineCon {

    @Autowired
    public  MedicineService medicineService;

    /**
     * 获取所有药品列表
     */
    @GetMapping("/list")
    public Map<String, Object> getAllMedicines() {
        return medicineService.getAllMedicines();
    }

    /**
     * 分页查询药品列表
     */
    @GetMapping("/list-page")
    public Map<String, Object> getMedicinesByPage(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        return medicineService.getMedicinesByPage(page, size);
    }

    /**
     * 根据ID获取药品详情
     */
    @GetMapping("/detail/{medicineId}")
    public Map<String, Object> getMedicineById(@PathVariable Integer medicineId) {
        return medicineService.getMedicineById(medicineId);
    }

    /**
     * 根据药品名称搜索
     */
    @GetMapping("/search")
    public Map<String, Object> searchMedicinesByName(@RequestParam String name) {
        return medicineService.searchMedicinesByName(name);
    }

    /**
     * 添加药品
     */
    @PostMapping("/add")
    public Map<String, Object> addMedicine(@RequestBody Medicine medicine) {
        return medicineService.addMedicine(medicine);
    }

    /**
     * 更新药品信息
     */
    @PutMapping("/update")
    public Map<String, Object> updateMedicine(@RequestBody Medicine medicine) {
        return medicineService.updateMedicine(medicine);
    }

    /**
     * 删除药品
     */
    @DeleteMapping("/delete/{medicineId}")
    public Map<String, Object> deleteMedicine(@PathVariable Integer medicineId) {
        return medicineService.deleteMedicine(medicineId);
    }

    /**
     * 获取药品总数（用于首页统计）
     */
    @GetMapping("/count")
    public Map<String, Object> getMedicineCount() {
        return medicineService.getMedicineCount();
    }
}