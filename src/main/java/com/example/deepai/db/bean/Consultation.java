package com.example.deepai.db.bean;

import java.time.LocalDateTime;

/**
 *问诊记录
 */
public class Consultation {
    private Integer consultation_id;
    private Integer user_id;
    private String name;
    private String symptom_description;
    private String ai_diagnosis;
    private String doctor_opinion;
    private String status;
    private LocalDateTime creation_time;

    // 构造方法
    public Consultation() {
    }

    public Consultation(Integer consultation_id, Integer user_id, String name,
                        String symptom_description, String ai_diagnosis,
                        String doctor_opinion, String status, LocalDateTime creation_time) {
        this.consultation_id = consultation_id;
        this.user_id = user_id;
        this.name = name;
        this.symptom_description = symptom_description;
        this.ai_diagnosis = ai_diagnosis;
        this.doctor_opinion = doctor_opinion;
        this.status = status;
        this.creation_time = creation_time;
    }

    public Integer getConsultation_id() {
        return consultation_id;
    }

    public void setConsultation_id(Integer consultation_id) {
        this.consultation_id = consultation_id;
    }

    public Integer getUser_id() {
        return user_id;
    }

    public void setUser_id(Integer user_id) {
        this.user_id = user_id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSymptom_description() {
        return symptom_description;
    }

    public void setSymptom_description(String symptom_description) {
        this.symptom_description = symptom_description;
    }

    public String getAi_diagnosis() {
        return ai_diagnosis;
    }

    public void setAi_diagnosis(String ai_diagnosis) {
        this.ai_diagnosis = ai_diagnosis;
    }

    public String getDoctor_opinion() {
        return doctor_opinion;
    }

    public void setDoctor_opinion(String doctor_opinion) {
        this.doctor_opinion = doctor_opinion;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreation_time() {
        return creation_time;
    }

    public void setCreation_time(LocalDateTime creation_time) {
        this.creation_time = creation_time;
    }

    @Override
    public String toString() {
        return "Consultation{" +
                "consultation_id=" + consultation_id +
                ", user_id=" + user_id +
                ", name='" + name + '\'' +
                ", symptom_description='" + symptom_description + '\'' +
                ", ai_diagnosis='" + ai_diagnosis + '\'' +
                ", doctor_opinion='" + doctor_opinion + '\'' +
                ", status='" + status + '\'' +
                ", creation_time=" + creation_time +
                '}';
    }
}