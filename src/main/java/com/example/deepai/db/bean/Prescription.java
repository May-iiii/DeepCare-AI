package com.example.deepai.db.bean;

public class Prescription {
    private Integer prescriptionId;
    private Integer consultationId;
    private String name;
    private Integer medicineId;
    private String dosage;
    private Integer daySupply;
    private String notes;
    private String creationTime;

    // 构造函数
    public Prescription() {}

    public Prescription(Integer consultationId, String name, Integer medicineId, String dosage, Integer daySupply, String notes, String creationTime) {
        this.consultationId = consultationId;
        this.name = name;
        this.medicineId = medicineId;
        this.dosage = dosage;
        this.daySupply = daySupply;
        this.notes = notes;
        this.creationTime = creationTime;
    }

    // Getter和Setter方法
    public Integer getPrescriptionId() { return prescriptionId; }
    public void setPrescriptionId(Integer prescriptionId) { this.prescriptionId = prescriptionId; }

    public Integer getConsultationId() { return consultationId; }
    public void setConsultationId(Integer consultationId) { this.consultationId = consultationId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Integer getMedicineId() { return medicineId; }
    public void setMedicineId(Integer medicineId) { this.medicineId = medicineId; }

    public String getDosage() { return dosage; }
    public void setDosage(String dosage) { this.dosage = dosage; }

    public Integer getDaySupply() { return daySupply; }
    public void setDaySupply(Integer daySupply) { this.daySupply = daySupply; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getCreationTime() { return creationTime; }
    public void setCreationTime(String creationTime) { this.creationTime = creationTime; }

    @Override
    public String toString() {
        return "Prescription{" +
                "prescriptionId=" + prescriptionId +
                ", consultationId=" + consultationId +
                ", name='" + name + '\'' +
                ", medicineId=" + medicineId +
                ", dosage='" + dosage + '\'' +
                ", daySupply=" + daySupply +
                ", notes='" + notes + '\'' +
                ", creationTime='" + creationTime + '\'' +
                '}';
    }
}