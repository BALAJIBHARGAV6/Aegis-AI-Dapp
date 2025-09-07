/**
 * Smart Profit Splitter Contract
 * Automated profit distribution for AI-assisted DeFi trading
 * 
 * This Move smart contract handles intelligent profit distribution
 * between users and AI agents based on trading performance and
 * configured split ratios on the Aptos blockchain.
 */

module smart_splitter::smart_splitter {
    use std::signer;
    use std::vector;
    use std::string::{Self, String};
    use aptos_framework::coin::{Self, Coin};
    use aptos_framework::aptos_coin::AptosCoin;
    use aptos_framework::timestamp;
    use aptos_framework::account;
    use aptos_framework::event::{Self, EventHandle};
    use aptos_framework::math64;

    // Error constants
    const E_NOT_AUTHORIZED: u64 = 1;
    const E_INVALID_SPLIT_PERCENTAGE: u64 = 2;
    const E_INSUFFICIENT_PROFITS: u64 = 3;
    const E_SPLIT_CONFIG_NOT_FOUND: u64 = 4;
    const E_INVALID_AMOUNT: u64 = 5;
    const E_ZERO_PROFITS: u64 = 6;

    // Split configuration for profit distribution
    struct SplitConfig has key, store {
        user_address: address,
        ai_agent_address: address,
        user_percentage: u8,
        ai_percentage: u8,
        performance_bonus_enabled: bool,
        min_profit_threshold: u64,
        total_profits_distributed: u64,
        split_count: u64,
        created_at: u64,
        last_update: u64,
    }

    // Performance tracking for dynamic split adjustment
    struct PerformanceMetrics has store {
        total_trades: u64,
        successful_trades: u64,
        total_profit_generated: u64,
        avg_profit_per_trade: u64,
        performance_score: u8, // 0-100 score
        last_performance_update: u64,
    }

    // Global registry for all split configurations
    struct SplitterRegistry has key {
        active_configs: vector<address>,
        total_profits_processed: u64,
        total_splits_executed: u64,
    }

    // Event structures for transparency
    struct ProfitSplitEvent has drop, store {
        user_address: address,
        ai_agent_address: address,
        total_profit: u64,
        user_share: u64,
        ai_share: u64,
        performance_bonus: u64,
        timestamp: u64,
    }

    struct ConfigUpdateEvent has drop, store {
        user_address: address,
        old_user_percentage: u8,
        new_user_percentage: u8,
        performance_bonus_enabled: bool,
        timestamp: u64,
    }

    // Global event handles
    struct Events has key {
        split_events: EventHandle<ProfitSplitEvent>,
        config_events: EventHandle<ConfigUpdateEvent>,
    }

    /**
     * Initialize the smart splitter module
     * Called once during deployment
     */
    fun init_module(account: &signer) {
        let account_addr = signer::address_of(account);
        
        // Initialize global registry
        move_to(account, SplitterRegistry {
            active_configs: vector::empty<address>(),
            total_profits_processed: 0,
            total_splits_executed: 0,
        });

        // Initialize event handles
        move_to(account, Events {
            split_events: account::new_event_handle<ProfitSplitEvent>(account),
            config_events: account::new_event_handle<ConfigUpdateEvent>(account),
        });
    }

    /**
     * Create a new profit split configuration
     * User defines how profits will be shared with AI agent
     */
    public entry fun create_split_config(
        user: &signer,
        ai_agent_address: address,
        user_percentage: u8,
        enable_performance_bonus: bool,
        min_profit_threshold: u64
    ) acquires SplitterRegistry, Events {
        let user_addr = signer::address_of(user);
        
        // Validate split percentages (must sum to 100)
        assert!(user_percentage <= 100, E_INVALID_SPLIT_PERCENTAGE);
        let ai_percentage = 100 - user_percentage;
        
        // Ensure config doesn't already exist
        assert!(!exists<SplitConfig>(user_addr), E_SPLIT_CONFIG_NOT_FOUND);

        // Create split configuration
        let config = SplitConfig {
            user_address: user_addr,
            ai_agent_address,
            user_percentage,
            ai_percentage,
            performance_bonus_enabled: enable_performance_bonus,
            min_profit_threshold,
            total_profits_distributed: 0,
            split_count: 0,
            created_at: timestamp::now_seconds(),
            last_update: timestamp::now_seconds(),
        };

        // Store configuration
        move_to(user, config);

        // Update global registry
        let registry = borrow_global_mut<SplitterRegistry>(@smart_splitter);
        vector::push_back(&mut registry.active_configs, user_addr);

        // Emit configuration event
        let events = borrow_global_mut<Events>(@smart_splitter);
        event::emit_event(&mut events.config_events, ConfigUpdateEvent {
            user_address: user_addr,
            old_user_percentage: 0,
            new_user_percentage: user_percentage,
            performance_bonus_enabled: enable_performance_bonus,
            timestamp: timestamp::now_seconds(),
        });
    }

    /**
     * Execute profit split based on configuration
     * Distributes profits between user and AI agent
     */
    public entry fun split_profits(
        caller: &signer,
        user_address: address,
        total_profit: u64,
        performance_metrics: u64, // Performance score (0-100)
    ) acquires SplitConfig, SplitterRegistry, Events {
        assert!(exists<SplitConfig>(user_address), E_SPLIT_CONFIG_NOT_FOUND);
        assert!(total_profit > 0, E_ZERO_PROFITS);

        let config = borrow_global_mut<SplitConfig>(user_address);
        assert!(total_profit >= config.min_profit_threshold, E_INSUFFICIENT_PROFITS);

        // Calculate base split amounts
        let user_base_share = (total_profit * (config.user_percentage as u64)) / 100;
        let ai_base_share = total_profit - user_base_share;

        // Calculate performance bonus if enabled
        let performance_bonus = if (config.performance_bonus_enabled && performance_metrics > 80) {
            // AI gets bonus for high performance (max 10% of total profit)
            let bonus_percentage = math64::min((performance_metrics - 80) / 2, 10);
            (total_profit * bonus_percentage) / 100
        } else {
            0
        };

        // Adjust final shares with performance bonus
        let final_ai_share = ai_base_share + performance_bonus;
        let final_user_share = total_profit - final_ai_share;

        // Update configuration statistics
        config.total_profits_distributed = config.total_profits_distributed + total_profit;
        config.split_count = config.split_count + 1;
        config.last_update = timestamp::now_seconds();

        // Update global registry
        let registry = borrow_global_mut<SplitterRegistry>(@smart_splitter);
        registry.total_profits_processed = registry.total_profits_processed + total_profit;
        registry.total_splits_executed = registry.total_splits_executed + 1;

        // Transfer profits (in actual implementation, this would handle coin transfers)
        // For now, we emit events to track the distribution

        // Emit profit split event
        let events = borrow_global_mut<Events>(@smart_splitter);
        event::emit_event(&mut events.split_events, ProfitSplitEvent {
            user_address,
            ai_agent_address: config.ai_agent_address,
            total_profit,
            user_share: final_user_share,
            ai_share: final_ai_share,
            performance_bonus,
            timestamp: timestamp::now_seconds(),
        });
    }

    /**
     * Update existing split configuration
     * User can modify profit sharing parameters
     */
    public entry fun update_split_config(
        user: &signer,
        new_user_percentage: u8,
        enable_performance_bonus: bool,
        new_min_threshold: u64
    ) acquires SplitConfig, Events {
        let user_addr = signer::address_of(user);
        assert!(exists<SplitConfig>(user_addr), E_SPLIT_CONFIG_NOT_FOUND);
        assert!(new_user_percentage <= 100, E_INVALID_SPLIT_PERCENTAGE);

        let config = borrow_global_mut<SplitConfig>(user_addr);
        let old_percentage = config.user_percentage;

        // Update configuration
        config.user_percentage = new_user_percentage;
        config.ai_percentage = 100 - new_user_percentage;
        config.performance_bonus_enabled = enable_performance_bonus;
        config.min_profit_threshold = new_min_threshold;
        config.last_update = timestamp::now_seconds();

        // Emit configuration update event
        let events = borrow_global_mut<Events>(@smart_splitter);
        event::emit_event(&mut events.config_events, ConfigUpdateEvent {
            user_address: user_addr,
            old_user_percentage: old_percentage,
            new_user_percentage: new_user_percentage,
            performance_bonus_enabled: enable_performance_bonus,
            timestamp: timestamp::now_seconds(),
        });
    }

    /**
     * Calculate optimal split based on AI performance
     * Dynamic adjustment for better profit sharing
     */
    public fun calculate_dynamic_split(
        base_user_percentage: u8,
        ai_performance_score: u8,
        total_trades: u64,
        successful_trades: u64
    ): (u8, u8, u8) {
        // Calculate success rate
        let success_rate = if (total_trades > 0) {
            ((successful_trades * 100) / total_trades) as u8
        } else {
            0
        };

        // Adjust split based on performance metrics
        let performance_adjustment = if (ai_performance_score >= 90 && success_rate >= 85) {
            5 // AI gets 5% bonus for exceptional performance
        } else if (ai_performance_score >= 75 && success_rate >= 70) {
            2 // AI gets 2% bonus for good performance
        } else if (ai_performance_score < 50 || success_rate < 50) {
            -5 // AI loses 5% for poor performance (minimum 5% share)
        } else {
            0 // No adjustment for average performance
        };

        // Calculate adjusted percentages
        let adjusted_user_percentage = if (base_user_percentage as i16 + performance_adjustment >= 5) {
            ((base_user_percentage as i16 + performance_adjustment) as u8)
        } else {
            math64::max(base_user_percentage - 5, 50) // Minimum 50% for user
        };

        let adjusted_ai_percentage = 100 - adjusted_user_percentage;
        let bonus_applied = math64::abs(performance_adjustment) as u8;

        (adjusted_user_percentage, adjusted_ai_percentage, bonus_applied)
    }

    // View functions for configuration data

    #[view]
    public fun get_split_config(user_address: address): (u8, u8, bool, u64) acquires SplitConfig {
        assert!(exists<SplitConfig>(user_address), E_SPLIT_CONFIG_NOT_FOUND);
        let config = borrow_global<SplitConfig>(user_address);
        (
            config.user_percentage,
            config.ai_percentage,
            config.performance_bonus_enabled,
            config.min_profit_threshold
        )
    }

    #[view]
    public fun get_split_statistics(user_address: address): (u64, u64, u64) acquires SplitConfig {
        assert!(exists<SplitConfig>(user_address), E_SPLIT_CONFIG_NOT_FOUND);
        let config = borrow_global<SplitConfig>(user_address);
        (
            config.total_profits_distributed,
            config.split_count,
            config.last_update
        )
    }

    #[view]
    public fun get_global_statistics(): (u64, u64) acquires SplitterRegistry {
        let registry = borrow_global<SplitterRegistry>(@smart_splitter);
        (
            registry.total_profits_processed,
            registry.total_splits_executed
        )
    }

    #[view]
    public fun calculate_split_preview(
        user_percentage: u8,
        total_profit: u64,
        performance_score: u8,
        performance_bonus_enabled: bool
    ): (u64, u64, u64) {
        let user_base_share = (total_profit * (user_percentage as u64)) / 100;
        let ai_base_share = total_profit - user_base_share;

        let performance_bonus = if (performance_bonus_enabled && performance_score > 80) {
            let bonus_percentage = math64::min((performance_score - 80) / 2, 10);
            (total_profit * bonus_percentage) / 100
        } else {
            0
        };

        let final_ai_share = ai_base_share + performance_bonus;
        let final_user_share = total_profit - final_ai_share;

        (final_user_share, final_ai_share, performance_bonus)
    }

    #[view]
    public fun is_config_exists(user_address: address): bool {
        exists<SplitConfig>(user_address)
    }
}
