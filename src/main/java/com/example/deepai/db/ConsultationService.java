package com.example.deepai.db;

import com.example.deepai.db.bean.Consultation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 问诊记录服务类
 */
@Service
public class ConsultationService {

    @Autowired
    private ConsultationMapper consultationMapper;

    // 获取所有问诊记录
    public List<Consultation> getAllConsultations() {
        return consultationMapper.findAllConsultations();
    }

    // 根据姓名搜索问诊记录
    public List<Consultation> searchConsultationsByName(String name) {
        return consultationMapper.findConsultationsByName(name);
    }

    // 根据ID获取问诊记录
//    public Consultation getConsultationById(Integer id) {
//        return consultationMapper.findConsultationById(id);
//    }

    // 添加问诊记录
    public boolean addConsultation(Consultation consultation) {
        try {
            int result = consultationMapper.insertConsultation(consultation);
            return result > 0;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    //删除问诊记录
    public boolean deleteConsultation(Integer id) {
        try {
            int result = consultationMapper.deleteConsultation(id);
            return result > 0;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    //编辑问诊记录
    public Consultation getConsultationById(Integer id) {
        try {
            return consultationMapper.selectConsultationById(id);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public boolean updateConsultation(Consultation consultation) {
        try {
            int result = consultationMapper.updateConsultation(consultation);
            return result > 0;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }




}
