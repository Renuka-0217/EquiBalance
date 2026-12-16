package com.equibalance.service.split;

import com.equibalance.model.enums.SplitType;

public class SplitCalculatorFactory {

    public SplitCalculator getCalculator(SplitType splitType) {
        if (splitType == null) {
            throw new IllegalArgumentException("Split type cannot be null");
        }

        return switch (splitType) {
            case EQUAL -> new EqualSplitCalculator();
            case CUSTOM -> new CustomSplitCalculator();
            case PERCENTAGE -> new PercentageSplitCalculator();
        };
    }
}
