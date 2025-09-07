/**
 * Portfolio Manager Smart Contract
 * Secure DeFi portfolio management with AI agent integration
 * 
 * This Move smart contract enables secure portfolio management
 * with integrated AI agent authorization for automated trading
 * and profit optimization on the Aptos blockchain.
 */

module portfolio_manager::portfolio_manager {
    use std::signer;
    use std::string::{Self, String};
    use std::vector;
    use aptos_framework::coin::{Self, Coin};
    use aptos_framework::aptos_coin::AptosCoin;
    use aptos_framework::timestamp;
    use aptos_framework::account;
    use aptos_framework::event::{Self, EventHandle};

    // Error constants
    const E_NOT_AUTHORIZED: u64 = 1;
    const E_INSUFFICIENT_BALANCE: u64 = 2;
    const E_PORTFOLIO_NOT_FOUND: u64 = 3;
    const E_INVALID_AMOUNT: u64 = 4;
    const E_AI_AGENT_NOT_SET: u64 = 5;
    const E_TRADING_PAUSED: u64 = 6;

    // Portfolio structure for secure fund management
    struct Portfolio has key, store {
        owner: address,
        balance: u64,
        ai_agent_authorized: bool,
        ai_agent_address: address,
        trading_enabled: bool,
        created_at: u64,
        last_update: u64,
        profit_split_percentage: u8, // For AI agent profit sharing
    }

    // Global portfolio registry
    struct PortfolioRegistry has key {
        portfolios: vector<address>,
        total_value_locked: u64,
        active_portfolios: u64,
    }

    // Event structures for transparency
    struct DepositEvent has drop, store {
        owner: address,
        amount: u64,
        new_balance: u64,
        timestamp: u64,
    }

    struct WithdrawEvent has drop, store {
        owner: address,
        amount: u64,
        remaining_balance: u64,
        timestamp: u64,
    }

    struct AITradeEvent has drop, store {
        portfolio_owner: address,
        ai_agent: address,
        trade_type: String,
        amount: u64,
        timestamp: u64,
    }

    // Global event handles
    struct Events has key {
        deposit_events: EventHandle<DepositEvent>,
        withdraw_events: EventHandle<WithdrawEvent>,
        ai_trade_events: EventHandle<AITradeEvent>,
    }

    /**
     * Initialize the portfolio manager module
     * Called once during deployment
     */
    fun init_module(account: &signer) {
        let account_addr = signer::address_of(account);
        
        // Initialize global registry
        move_to(account, PortfolioRegistry {
            portfolios: vector::empty<address>(),
            total_value_locked: 0,
            active_portfolios: 0,
        });

        // Initialize event handles
        move_to(account, Events {
            deposit_events: account::new_event_handle<DepositEvent>(account),
            withdraw_events: account::new_event_handle<WithdrawEvent>(account),
            ai_trade_events: account::new_event_handle<AITradeEvent>(account),
        });
    }

    /**
     * Create a new portfolio for secure DeFi management
     * Each user can have one portfolio per address
     */
    public entry fun create_portfolio(
        user: &signer,
        initial_deposit: u64,
        enable_ai_trading: bool
    ) acquires PortfolioRegistry, Events {
        let user_addr = signer::address_of(user);
        
        // Ensure portfolio doesn't already exist
        assert!(!exists<Portfolio>(user_addr), E_PORTFOLIO_NOT_FOUND);
        assert!(initial_deposit > 0, E_INVALID_AMOUNT);

        // Transfer initial deposit from user
        let coins = coin::withdraw<AptosCoin>(user, initial_deposit);
        let coin_value = coin::value(&coins);

        // Create portfolio structure
        let portfolio = Portfolio {
            owner: user_addr,
            balance: coin_value,
            ai_agent_authorized: enable_ai_trading,
            ai_agent_address: @0x0, // Will be set when AI agent is authorized
            trading_enabled: enable_ai_trading,
            created_at: timestamp::now_seconds(),
            last_update: timestamp::now_seconds(),
            profit_split_percentage: 20, // 20% profit share for AI agent
        };

        // Store portfolio
        move_to(user, portfolio);

        // Update global registry
        let registry = borrow_global_mut<PortfolioRegistry>(@portfolio_manager);
        vector::push_back(&mut registry.portfolios, user_addr);
        registry.total_value_locked = registry.total_value_locked + coin_value;
        registry.active_portfolios = registry.active_portfolios + 1;

        // Store the deposited coins
        coin::destroy_zero(coins);

        // Emit deposit event
        let events = borrow_global_mut<Events>(@portfolio_manager);
        event::emit_event(&mut events.deposit_events, DepositEvent {
            owner: user_addr,
            amount: coin_value,
            new_balance: coin_value,
            timestamp: timestamp::now_seconds(),
        });
    }

    /**
     * Deposit additional funds to existing portfolio
     */
    public entry fun deposit(user: &signer, amount: u64) 
    acquires Portfolio, PortfolioRegistry, Events {
        let user_addr = signer::address_of(user);
        assert!(exists<Portfolio>(user_addr), E_PORTFOLIO_NOT_FOUND);
        assert!(amount > 0, E_INVALID_AMOUNT);

        // Transfer coins from user
        let coins = coin::withdraw<AptosCoin>(user, amount);
        let coin_value = coin::value(&coins);

        // Update portfolio balance
        let portfolio = borrow_global_mut<Portfolio>(user_addr);
        portfolio.balance = portfolio.balance + coin_value;
        portfolio.last_update = timestamp::now_seconds();

        // Update global registry
        let registry = borrow_global_mut<PortfolioRegistry>(@portfolio_manager);
        registry.total_value_locked = registry.total_value_locked + coin_value;

        // Store deposited coins
        coin::destroy_zero(coins);

        // Emit deposit event
        let events = borrow_global_mut<Events>(@portfolio_manager);
        event::emit_event(&mut events.deposit_events, DepositEvent {
            owner: user_addr,
            amount: coin_value,
            new_balance: portfolio.balance,
            timestamp: timestamp::now_seconds(),
        });
    }

    /**
     * Withdraw funds from portfolio
     * Only portfolio owner can withdraw
     */
    public entry fun withdraw(user: &signer, amount: u64) 
    acquires Portfolio, PortfolioRegistry, Events {
        let user_addr = signer::address_of(user);
        assert!(exists<Portfolio>(user_addr), E_PORTFOLIO_NOT_FOUND);
        assert!(amount > 0, E_INVALID_AMOUNT);

        let portfolio = borrow_global_mut<Portfolio>(user_addr);
        assert!(portfolio.balance >= amount, E_INSUFFICIENT_BALANCE);

        // Update portfolio balance
        portfolio.balance = portfolio.balance - amount;
        portfolio.last_update = timestamp::now_seconds();

        // Update global registry
        let registry = borrow_global_mut<PortfolioRegistry>(@portfolio_manager);
        registry.total_value_locked = registry.total_value_locked - amount;

        // Transfer coins to user
        let coins = coin::zero<AptosCoin>();
        coin::merge(&mut coins, coin::withdraw<AptosCoin>(user, amount));
        coin::deposit(user_addr, coins);

        // Emit withdraw event
        let events = borrow_global_mut<Events>(@portfolio_manager);
        event::emit_event(&mut events.withdraw_events, WithdrawEvent {
            owner: user_addr,
            amount,
            remaining_balance: portfolio.balance,
            timestamp: timestamp::now_seconds(),
        });
    }

    /**
     * Authorize AI agent for automated trading
     * Portfolio owner can enable/disable AI trading
     */
    public entry fun authorize_ai_agent(
        user: &signer,
        ai_agent_addr: address,
        enable: bool
    ) acquires Portfolio {
        let user_addr = signer::address_of(user);
        assert!(exists<Portfolio>(user_addr), E_PORTFOLIO_NOT_FOUND);

        let portfolio = borrow_global_mut<Portfolio>(user_addr);
        portfolio.ai_agent_authorized = enable;
        portfolio.ai_agent_address = if (enable) { ai_agent_addr } else { @0x0 };
        portfolio.trading_enabled = enable;
        portfolio.last_update = timestamp::now_seconds();
    }

    /**
     * AI agent executes trades on behalf of portfolio owner
     * Secure function with authorization checks
     */
    public entry fun ai_trade(
        ai_agent: &signer,
        portfolio_owner: address,
        trade_type: String,
        amount: u64
    ) acquires Portfolio, Events {
        let ai_agent_addr = signer::address_of(ai_agent);
        assert!(exists<Portfolio>(portfolio_owner), E_PORTFOLIO_NOT_FOUND);

        let portfolio = borrow_global<Portfolio>(portfolio_owner);
        assert!(portfolio.ai_agent_authorized, E_NOT_AUTHORIZED);
        assert!(portfolio.ai_agent_address == ai_agent_addr, E_NOT_AUTHORIZED);
        assert!(portfolio.trading_enabled, E_TRADING_PAUSED);
        assert!(amount > 0 && amount <= portfolio.balance, E_INVALID_AMOUNT);

        // Emit AI trade event for transparency
        let events = borrow_global_mut<Events>(@portfolio_manager);
        event::emit_event(&mut events.ai_trade_events, AITradeEvent {
            portfolio_owner,
            ai_agent: ai_agent_addr,
            trade_type,
            amount,
            timestamp: timestamp::now_seconds(),
        });
    }

    /**
     * Update profit split percentage for AI agent
     */
    public entry fun update_profit_split(
        user: &signer,
        new_percentage: u8
    ) acquires Portfolio {
        let user_addr = signer::address_of(user);
        assert!(exists<Portfolio>(user_addr), E_PORTFOLIO_NOT_FOUND);
        assert!(new_percentage <= 50, E_INVALID_AMOUNT); // Max 50% profit share

        let portfolio = borrow_global_mut<Portfolio>(user_addr);
        portfolio.profit_split_percentage = new_percentage;
        portfolio.last_update = timestamp::now_seconds();
    }

    // View functions for portfolio data

    #[view]
    public fun get_portfolio_balance(owner: address): u64 acquires Portfolio {
        assert!(exists<Portfolio>(owner), E_PORTFOLIO_NOT_FOUND);
        let portfolio = borrow_global<Portfolio>(owner);
        portfolio.balance
    }

    #[view]
    public fun get_portfolio_info(owner: address): (u64, bool, address, u8) acquires Portfolio {
        assert!(exists<Portfolio>(owner), E_PORTFOLIO_NOT_FOUND);
        let portfolio = borrow_global<Portfolio>(owner);
        (
            portfolio.balance,
            portfolio.ai_agent_authorized,
            portfolio.ai_agent_address,
            portfolio.profit_split_percentage
        )
    }

    #[view]
    public fun get_total_value_locked(): u64 acquires PortfolioRegistry {
        let registry = borrow_global<PortfolioRegistry>(@portfolio_manager);
        registry.total_value_locked
    }

    #[view]
    public fun get_active_portfolios(): u64 acquires PortfolioRegistry {
        let registry = borrow_global<PortfolioRegistry>(@portfolio_manager);
        registry.active_portfolios
    }

    #[view]
    public fun is_ai_authorized(owner: address): bool acquires Portfolio {
        if (!exists<Portfolio>(owner)) {
            false
        } else {
            let portfolio = borrow_global<Portfolio>(owner);
            portfolio.ai_agent_authorized && portfolio.trading_enabled
        }
    }
}
