package com.example.deepai.db;

import com.example.deepai.db.bean.Prescription;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PrescriptionService {

    @Autowired
    private PrescriptionMapper prescriptionMapper;

    public List<Prescription> getAllPrescriptions() {
        return prescriptionMapper.findAll();
    }

    public Map<String, Object> getPrescriptionsByPage(int page, int size) {
        int start = (page - 1) * size;
        List<Prescription> prescriptions = prescriptionMapper.findByPage(start, size);
        int total = prescriptionMapper.count();

        Map<String, Object> result = new HashMap<>();
        result.put("list", prescriptions);
        result.put("total", total);
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) total / size));

        return result;
    }

    public Map<String, Object> searchPrescriptions(String keyword, int page, int size) {
        int start = (page - 1) * size;
        List<Prescription> prescriptions = prescriptionMapper.searchByKeyword(keyword, start, size);
        int total = prescriptionMapper.countByKeyword(keyword);

        Map<String, Object> result = new HashMap<>();
        result.put("list", prescriptions);
        result.put("total", total);
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) total / size));

        return result;
    }

    public Prescription getPrescriptionById(Integer prescriptionId) {
        return prescriptionMapper.findById(prescriptionId);
    }

    public boolean addPrescription(Prescription prescription) {
        return prescriptionMapper.insert(prescription) > 0;
    }

    public boolean updatePrescription(Prescription prescription) {
        return prescriptionMapper.update(prescription) > 0;
    }

    public boolean deletePrescription(Integer prescriptionId) {
        return prescriptionMapper.delete(prescriptionId) > 0;
    }

    public List<Prescription> getPrescriptionsByConsultationId(Integer consultationId) {
        return prescriptionMapper.findByConsultationId(consultationId);
    }
}