package com.example.deepai.db.bean;

public class Medicine {
    private Integer medicine_id;
    private String generic_name;
    private String indication;
    private String contraindication;
    private String dosage;
    private String interaction;

    // 无参构造方法
    public Medicine() {
    }

    // 全参构造方法
    public Medicine(Integer medicine_id, String generic_name, String indication,
                    String contraindication, String dosage, String interaction) {
        this.medicine_id = medicine_id;
        this.generic_name = generic_name;
        this.indication = indication;
        this.contraindication = contraindication;
        this.dosage = dosage;
        this.interaction = interaction;
    }


    public Integer getMedicine_id() {
        return medicine_id;
    }

    public void setMedicine_id(Integer medicine_id) {
        this.medicine_id = medicine_id;
    }

    public String getGeneric_name() {
        return generic_name;
    }

    public void setGeneric_name(String generic_name) {
        this.generic_name = generic_name;
    }

    public String getIndication() {
        return indication;
    }

    public void setIndication(String indication) {
        this.indication = indication;
    }

    public String getContraindication() {
        return contraindication;
    }

    public void setContraindication(String contraindication) {
        this.contraindication = contraindication;
    }

    public String getDosage() {
        return dosage;
    }

    public void setDosage(String dosage) {
        this.dosage = dosage;
    }

    public String getInteraction() {
        return interaction;
    }

    public void setInteraction(String interaction) {
        this.interaction = interaction;
    }

    @Override
    public String toString() {
        return "Medicine{" +
                "medicine_id=" + medicine_id +
                ", generic_name='" + generic_name + '\'' +
                ", indication='" + indication + '\'' +
                ", contraindication='" + contraindication + '\'' +
                ", dosage='" + dosage + '\'' +
                ", interaction='" + interaction + '\'' +
                '}';
    }
}