package com.example.deepai.controller;

import com.example.deepai.db.PhysiologyService;
import com.example.deepai.db.bean.Physiology;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 生理指标控制器
 */
@RestController
@RequestMapping("/api/physiology")
@CrossOrigin(origins = "*")
public class PhysiologyCon {

    @Autowired
    private PhysiologyService physiologyService;

    /**
     * 获取所有生理指标记录GET http://localhost:8080/api/physiology/all
     */
    @GetMapping("/all")
    public Map<String, Object> getAllPhysiologies() {
        return physiologyService.getAllPhysiologies();
    }

    /**
     * 分页获取生理指标记录
     */
    @GetMapping("/list")
    public Map<String, Object> getPhysiologiesByPage(
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        return physiologyService.getPhysiologiesByPage(page, size);
    }

    /**
     * 根据ID获取生理指标记录
     */
    @GetMapping("/{recordId}")
    public Map<String, Object> getPhysiologyById(@PathVariable Integer recordId) {
        return physiologyService.getPhysiologyById(recordId);
    }

    /**
     * 添加生理指标记录
     */
    @PostMapping("/add")
    public Map<String, Object> addPhysiology(@RequestBody Physiology physiology) {
        return physiologyService.addPhysiology(physiology);
    }

    /**
     * 更新生理指标记录
     */
    @PutMapping("/update")
    public Map<String, Object> updatePhysiology(@RequestBody Physiology physiology) {
        return physiologyService.updatePhysiology(physiology);
    }

    /**
     * 删除生理指标记录
     */
    @DeleteMapping("/delete/{recordId}")
    public Map<String, Object> deletePhysiology(@PathVariable Integer recordId) {
        return physiologyService.deletePhysiology(recordId);
    }

    /**
     * 搜索生理指标记录
     */
    @GetMapping("/search")
    public Map<String, Object> searchPhysiologies(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size) {
        return physiologyService.searchPhysiologies(keyword, page, size);
    }

    /**
     * 获取用户最新的生理指标记录
     */
    @GetMapping("/latest/{userId}")
    public Map<String, Object> getLatestPhysiology(@PathVariable Integer userId) {
        return physiologyService.getLatestPhysiology(userId);
    }

    /**
     * 获取用户生理指标历史记录
     */
    @GetMapping("/history/{userId}")
    public Map<String, Object> getPhysiologyHistory(
            @PathVariable Integer userId,
            @RequestParam(defaultValue = "10") Integer limit) {
        return physiologyService.getPhysiologyHistory(userId, limit);
    }

    /**
     * 健康检查接口
     */
    @GetMapping("/health")
    public Map<String, Object> healthCheck() {
        Map<String, Object> result = new java.util.HashMap<>();
        result.put("status", "UP");
        result.put("service", "Physiology Service");
        result.put("timestamp", java.time.LocalDateTime.now().toString());
        return result;
    }
}
