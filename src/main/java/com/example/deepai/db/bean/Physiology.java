package com.example.deepai.db.bean;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 生理指标实体类
 */
public class Physiology {
    private Integer recordId;          // 记录ID
    private Integer userId;           // 用户ID
    private String name;              // 姓名
    private Integer heartRate;        // 心率
    private String bloodPressure;     // 血压
    private BigDecimal bodyTemperature; // 体温
    private BigDecimal oxygenSaturation; // 血氧饱和度
    private BigDecimal weight;        // 体重
    private String measurementTime;   // 测量时间
    private BigDecimal height; //身高
    private BigDecimal bloodSugar;//血糖

    // 无参构造方法
    public Physiology() {
    }

    // 全参构造方法
    public Physiology(Integer recordId, Integer userId, String name, Integer heartRate,
                      String bloodPressure, BigDecimal bodyTemperature, BigDecimal oxygenSaturation,
                      BigDecimal weight, String measurementTime) {
        this.recordId = recordId;
        this.userId = userId;
        this.name = name;
        this.heartRate = heartRate;
        this.bloodPressure = bloodPressure;
        this.bodyTemperature = bodyTemperature;
        this.oxygenSaturation = oxygenSaturation;
        this.weight = weight;
        this.measurementTime = measurementTime;
    }

    // Getter和Setter方法
    public Integer getRecordId() {
        return recordId;
    }

    public void setRecordId(Integer recordId) {
        this.recordId = recordId;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getHeartRate() {
        return heartRate;
    }

    public void setHeartRate(Integer heartRate) {
        this.heartRate = heartRate;
    }

    public String getBloodPressure() {
        return bloodPressure;
    }

    public void setBloodPressure(String bloodPressure) {
        this.bloodPressure = bloodPressure;
    }

    public BigDecimal getBodyTemperature() {
        return bodyTemperature;
    }

    public void setBodyTemperature(BigDecimal bodyTemperature) {
        this.bodyTemperature = bodyTemperature;
    }

    public BigDecimal getOxygenSaturation() {
        return oxygenSaturation;
    }

    public void setOxygenSaturation(BigDecimal oxygenSaturation) {
        this.oxygenSaturation = oxygenSaturation;
    }

    public BigDecimal getWeight() {
        return weight;
    }

    public void setWeight(BigDecimal weight) {
        this.weight = weight;
    }

    public String getMeasurementTime() {
        return measurementTime;
    }

    public void setMeasurementTime(String measurementTime) {
        this.measurementTime = measurementTime;
    }

    public BigDecimal getHeight() {
        return height;
    }
    public void setHeight(BigDecimal height) {
        this.height = height;
    }

    public BigDecimal getBloodSugar() {
        return bloodSugar;
    }
    public void setBloodSugar(BigDecimal bloodSugar) {
        this.bloodSugar = bloodSugar;
    }

    @Override
    public String toString() {
        return "Physiology{" +
                "recordId=" + recordId +
                ", userId=" + userId +
                ", name='" + name + '\'' +
                ", heartRate=" + heartRate +
                ", bloodPressure='" + bloodPressure + '\'' +
                ", bodyTemperature=" + bodyTemperature +
                ", oxygenSaturation=" + oxygenSaturation +
                ", weight=" + weight +
                ", measurementTime='" + measurementTime + '\'' +
                ", height=" + height +
                ", bloodSugar=" + bloodSugar +
                '}';
    }
}