package com.example.deepai.db.bean;

public class Health {
    private int record_id;
    private String name;
    private int user_id;
    private String birth_date;
    private String blood_type;
    private String chronic_disease;
    private String allergy_history;
    private String genetic_risk;

    public int getRecord_id() {
        return record_id;
    }

    public void setRecord_id(int record_id) {
        this.record_id = record_id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getUser_id() {
        return user_id;
    }

    public void setUser_id(int user_id) {
        this.user_id = user_id;
    }

    public String getBirth_date() {
        return birth_date;
    }

    public void setBirth_date(String birth_date) {
        this.birth_date = birth_date;
    }

    public String getBlood_type() {
        return blood_type;
    }

    public void setBlood_type(String blood_type) {
        this.blood_type = blood_type;
    }

    public String getChronic_disease() {
        return chronic_disease;
    }

    public void setChronic_disease(String chronic_disease) {
        this.chronic_disease = chronic_disease;
    }

    public String getAllergy_history() {
        return allergy_history;
    }

    public void setAllergy_history(String allergy_history) {
        this.allergy_history = allergy_history;
    }

    public String getGenetic_risk() {
        return genetic_risk;
    }

    public void setGenetic_risk(String genetic_risk) {
        this.genetic_risk = genetic_risk;
    }

    @Override
    public String toString() {
        return "Health{" +
                "record_id=" + record_id +
                ", name='" + name + '\'' +
                ", user_id=" + user_id +
                ", birth_date='" + birth_date + '\'' +
                ", blood_type='" + blood_type + '\'' +
                ", chronic_disease='" + chronic_disease + '\'' +
                ", allergy_history='" + allergy_history + '\'' +
                ", genetic_risk='" + genetic_risk + '\'' +
                '}';
    }
}
